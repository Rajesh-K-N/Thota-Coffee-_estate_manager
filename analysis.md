# Login Flow Analysis

## Code Path: signIn → useActionState → useEffect → router.push

### 1. `signIn` server action (LoginForm.tsx lines 8-50):

**Step-by-step flow:**
1. Extracts `email` and `password` from formData
2. Validates both are present (returns error if missing)
3. Creates Supabase server client and calls `supabase.auth.signInWithPassword({email, password})`
4. If auth error → returns `{ error: error.message }`
5. Calls `supabase.auth.getUser()` to get the authenticated user
6. If no user → returns `{ error: "User not found" }`
7. **Critical section**: Attempts to fetch profile:
   ```typescript
   try {
     const { data } = await supabase.from("profiles").select("estate_id").eq("id", user.id).single();
     profile = data;
   } catch (e) {
     // No profile exists yet - new user
   }
   ```
8. **Profile check**:
   - If `profile && profile.estate_id` → returns `{ success: true, redirectTo: "/dashboard" }`
   - Else → returns `{ success: true, redirectTo: "/onboarding" }`
9. Final return: `{ success: true }` (unreachable if profile check covers all cases)

### 2. `useActionState` hook (LoginForm.tsx line 53):
```typescript
const [state, formAction] = useActionState(signIn, null);
```
- `state` contains the return value from `signIn` (either `{ error: ... }`, `{ success: true, redirectTo: "/" }`, or `{ success: true }`)
- `formAction` is the function to submit the form

### 3. `useEffect` that handles redirect (LoginForm.tsx lines 58-62):
```typescript
useEffect(() => {
  if (state?.redirectTo) {
    router.push(state.redirectTo);
  }
}, [state]);
```
- Runs whenever `state` changes
- If `state.redirectTo` exists, calls `router.push(state.redirectTo)` to navigate client-side
- Dependency array `[state]` means it re-runs on every state change

### 4. Data flow summary:

```
User submits login form
       ↓
useActionState triggers signIn server action
       ↓
signIn: authenticate with Supabase auth
       ↓
signIn: getUser from auth
       ↓
signIn: query profiles table for estate_id (with .single())
       ↓
signIn: based on estate_id → return redirectTo "/dashboard" or "/onboarding"
       ↓
useEffect: detects state.redirectTo change
       ↓
router.push(state.redirectTo) → client-side navigation
       ↓
User lands on dashboard or onboarding page
```

## Issues with the try/catch for `.single()`

### Problem 1: Catch-all swallows all errors

The `catch (e)` block has no distinction between:
- **No profile exists** (legitimate new user) → should redirect to `/onboarding`
- **Profile query failed due to RLS policy error** → should show error, not silently redirect
- **Database connection error** → should show error, not silently redirect
- **Race condition / timing issue** → should show error

**Current behavior**: All errors result in `profile = null`, which causes the code to fall into the `else` branch and return `redirectTo: "/onboarding"`. This is **incorrect** for non-"no profile" errors.

### Problem 2: Potential redirect loop scenario

If the profile query fails intermittently (e.g., due to RLS policy misconfiguration, Supabase transient errors), the user could experience:
1. Sign in succeeds
2. Profile query fails → `profile = null` → redirect to `/onboarding`
3. User completes onboarding, gets redirected to `/dashboard`
4. But if profile query still fails on subsequent logins, user gets stuck in loop

### Problem 3: New user vs existing user without profile

- **New user** (no profile row exists): `.single()` throws `"PGRST116"` (row not found) → correctly handled as new user → `/onboarding`
- **Existing user without profile** (profile row deleted or never created): Same behavior → `/onboarding` (arguably correct, but user should be warned)
- **Existing user with profile but no estate_id**: `.single()` returns the profile row → `profile.estate_id` is `null` → falls into `else` → `/onboarding` (correct)

## Potential reasons for login-onboarding redirect loop

### Reason 1: Profile not being created after onboarding

When a new user goes through onboarding:
1. Sign in → no profile → redirect to `/onboarding`
2. User completes onboarding, gets/creates estate
3. Profile should be created with `estate_id`
4. But if profile creation fails or the user skips onboarding...
5. Next sign in → still no profile → redirect to `/onboarding` **again** → **loop**

### Reason 2: RLS policies blocking profile access

The `profiles` table has RLS enabled. If the RLS policies don't properly allow the authenticated user to read their own profile:
- `.single()` could throw even for existing profiles
- This would cause every login to redirect to `/onboarding`
- **This is a likely cause of apparent "redirect loops"**

### Reason 3: State persistence from useActionState

`useActionState` retains state across navigations. If:
1. User signs in → redirect to `/onboarding`
2. Navigation to `/onboarding` triggers re-render
3. The `state` from the signIn action might still be in context
4. If the `useEffect` re-fires with old state, could cause unexpected behavior

### Reason 4: Race between auth.getUser() and profile query

There's a small window between `supabase.auth.getUser()` and the profile query. If the user session is in a transitional state, the profile query might fail unexpectedly.

## Suspicious code patterns

### Pattern 1: Unused `return { success: true }` at line 49

```typescript
  if (profile && profile.estate_id) {
    return { success: true, redirectTo: "/dashboard" };
  } else {
    return { success: true, redirectTo: "/onboarding" };
  }

  return { success: true };  // UNREACHABLE - dead code
```
This is harmless but indicates the developer knew the if/else should cover all cases.

### Pattern 2: No error handling for profile query failure

The `catch (e)` block has a comment `// No profile exists yet - new user` but doesn't verify the error is actually "row not found". Any other error type is silently treated as "new user".

### Pattern 3: `router.push` inside useEffect could cause double navigation

If the form is submitted via traditional submit (not via `useActionState`), the form's default action could also trigger navigation, potentially causing double navigation attempts.

### Pattern 4: Missing `prevState` handling

The `signIn` function takes `prevState` but never uses it. This means if there's a validation error, the previous state is lost, and the UI has to rely solely on the returned error object.

## Recommendations

1. **Distinguish error types in the catch block**: Check the error code/message to only treat "row not found" as "new user", and show errors for other failures.

2. **Add profile creation in signIn or as a follow-up**: After successful sign in without a profile, either:
   - Create a minimal profile automatically, OR
   - Show a more explicit onboarding required state

3. **Log or monitor profile query errors**: In production, you'd want to know when the profile query fails for reasons other than "no profile".

4. **Consider using `maybeSingle()` or checking error code**: Supabase's `.single()` throws with specific error codes that can be checked.

5. **Ensure profile is created during onboarding**: The onboarding flow should create the profile with the correct `estate_id` before the user can access the dashboard.

6. **Add debugging**: Add console logs to track which code path is taken during login.
