export const USER_SUBSCRIPTION_ACTIVE = "x-user-subscription-active";

export function addSubscriptionActiveHeader(headers: Headers, active: boolean) {
	headers.set(USER_SUBSCRIPTION_ACTIVE, active.toString());
}

export function getSubscriptionActiveFromHeaders(headers: Headers): boolean {
	return headers.get(USER_SUBSCRIPTION_ACTIVE) === "true";
}
