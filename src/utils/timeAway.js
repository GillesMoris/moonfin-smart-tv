// Whether the time away from `leftAt` until `now` (both in ms) calls for the user picker, under the
// userPickerAfterBackground setting: 'never', or the minutes away it takes ('0' asks every time).
export const asksWhoIsWatching = (leftAt, now, setting) => {
	const minutes = parseInt(setting, 10)
	return leftAt != null && setting !== 'never' && Number.isFinite(minutes) && now - leftAt >= minutes * 60000
}
