export const ok = <T>(data: T, status = 200) =>
  Response.json({ success: true, data }, { status })

export const err = (message: string, status = 400) =>
  Response.json({ success: false, error: message }, { status })