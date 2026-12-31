# Login Flow Investigation Report

## Task: Analyze the login flow in LoginForm.tsx

### 1. signIn Server Action Flow (lines 8-50)

**Data path from form submission to redirect:**

```
Form submit
  ↓
useActionState(signIn, null) — triggers server action
  ↓
signIn():
  1. Extract email/password from formData, validate presence
  2. supabase.auth.signInWithPassword({email, password})
     → If auth error → return { error: error.message }
  3. supabase.auth.getUser() → get authenticated user
     → If no user → return { error: "User not found" }
  4. supabase.from("profiles").select("estate_id").eq("id", user.id).single()
     → On success: profile = { estate_id: ... }
     → On .single() throw: profile = null (catch-all, see issues below)
  5. If profile && profile.estate_id → return { success: true, redirectTo: "/dashboard" }
  6. Else → return { success: true, redirectTo: "/onboarding" }
  ↓
useEffect watches state change:
  if (state?.redirectTo) { router.push(state.redirectTo) }
  → Navigates client-side to dashboard or onboarding
```

### 2. try/catch for `.single()` — Edge Case Handling

**The catch block (lines 40-42) has a critical design flaw:**

```typescript
try {
  const { data } = await supabase.from("profiles").select("estate_id").eq("id", user.id).single();
  profile = data;
} catch (e) {
  // No profile exists yet - new user
}
```

**Problem**: The catch block is a blanket handler with NO error discrimination. It treats **all** `.single()` errors as "new user with no profile."

| Error Type | Current Behavior | Issue |
|------------|-----------------|-------|
| No row exists (PGRST116) | ✅ Correctly → `/onboarding` | New user |
| RLS policy violation | ❌ Incorrectly → `/onboarding` | User should see error |
| Database timeout/network error | ❌ Incorrectly → `/onboarding` | User should see error |
| Constraint violation | ❌ Incorrectly → `/onboarding` | User should see error |

**Result**: Any non-"row-not-found" error silently redirects to onboarding, hiding real problems and potentially causing apparent "redirect loops" when the query fails intermittently.

### 3. Potential Redirect Loop Causes

| Cause | Mechanism | Likelihood |
|-------|-----------|------------|
| **Profile not created during onboarding** | 1. Sign in → no profile → `/onboarding` 2. User completes onboarding but profile `estate_id` never persisted 3. Next sign in → still no profile → `/onboarding` → **loop** | 🔴 High — most likely |
| **RLS policies block profile access** | Policies don't allow `auth.uid() = id`, so `.single()` throws for every user, always routing to `/onboarding` | 🟠 Possible — check policies |
| **estate_id not saved in onboarding** | User joins/creates estate but `estate_id` not written to profiles table | 🟠 Possible — check onboarding flow |
| **useActionState state persistence** | State persists across navigations; could cause unexpected re-evaluation | 🟢 Low |

### 4. Suspicious / Problematic Code

| Issue | Location | Impact |
|-------|----------|--------|
| Blanket catch-all with no error differentiation | Lines 40-42 | Masks real errors; causes silent redirect-to-onboarding on query failures |
| Dead unreachable code | Line 49 (`return { success: true }`) | Harmless but indicates poor code hygiene |
| `prevState` accepted but never used | Line 8 (`signIn(prevState: any, ...)`) | Validation errors lose previous state |
| No logging/debugging in any code path | Throughout | Redirect loops impossible to diagnose without logs |
| No distinction between "no profile" vs "query error" | Entire signIn function | All errors treated the same way |

### 5. Root Cause Analysis — Why the Login-Onboarding Loop Occurs

**The primary cause** is almost certainly: **Profile `estate_id` is not being persisted after the onboarding flow completes.**

Sequence that causes the loop:
1. New user signs in → no profile exists → `signIn` returns `redirectTo: "/onboarding"` → user navigates to onboarding page
2. User completes onboarding (joins estate or creates one) → onboarding flow calls RPCs to `join_estate` or `create_estate`
3. **But the `profiles` table is never updated with the new `estate_id`** — the onboarding flow only updates estates/invite_codes, not the user's profile
4. User signs in again → still no profile with `estate_id` → `signIn` returns `redirectTo: "/onboarding"` → **loop repeats**

**Secondary cause** (if #1 is ruled out): **RLS policies on `profiles` table prevent the user from reading their own profile**, causing `.single()` to always throw, which always routes to `/onboarding`.

### 6. Recommended Fixes

#### Fix A: Proper error handling in signIn catch block

```typescript
catch (e: any) {
  const errorMsg = e?.message || e?.detail || String(e);
  // Only treat "row not found" as new user; other errors should surface
  if (errorMsg.includes('PGRST116') || errorMsg.includes('row not found')) {
    // No profile exists - new user, redirect to onboarding
  } else {
    // Real error - surface it
    return { error: errorMsg };
  }
}
```

#### Fix B: Ensure profile is created during onboarding

In `onboarding/page.tsx`, after a successful `join_estate` or `create_estate` RPC, also create/update the profile:

```typescript
// After join_estate or create_estate succeeds:
const { error: profileError } = await supabase.from("profiles")
  .upsert({
    id: user.id,
    estate_id: profile.estate_id,  // the estate just joined/created
  })
  .select()
  .single();
```

#### Fix C: Add debug logging

Add console logs to each code path in signIn to trace which branch is taken:

```typescript
console.log('signIn path:', profile ? 'has profile with estate_id' : 'no profile');
```

#### Fix D: Verify RLS policies

Ensure the `profiles` table RLS policy `Users can view their own profile` (`auth.uid() = id`) is working correctly. Test by signing in as a known user and checking if `supabase.from("profiles").select("*").eq("id", user.id).single()` succeeds.
