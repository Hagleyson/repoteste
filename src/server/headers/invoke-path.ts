export const INVOKE_PATH = "x-invoke-path";

export function addInvokePath(headers: Headers, pathname: string) {
	headers.set(INVOKE_PATH, pathname);
}

export function getInvokePathFromHeaders(headers: Headers): string {
	return headers.get(INVOKE_PATH) ?? "/";
}
