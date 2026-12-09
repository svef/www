/**
 * How a Logged-In Platform project lets the judges in. `password`: a username and password.
 * `other`: anything else (electronic ID, an invitation, a one-time code …), explained in words;
 * the board reviews those before the jury gets them.
 */
export const LOGIN_METHODS = ['password', 'other'] as const
export type LoginMethod = (typeof LOGIN_METHODS)[number]

/** The `loginInformation` answer, as the form edits it and the server stores it (encrypted). */
export type LoginAccess =
  | { method: 'password'; username?: string; password?: string; notes?: string }
  | { method: 'other'; instructions?: string }

export function isLoginMethod(v: unknown): v is LoginMethod {
  return typeof v === 'string' && (LOGIN_METHODS as readonly string[]).includes(v)
}
