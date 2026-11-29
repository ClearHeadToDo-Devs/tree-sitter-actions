; Every action state value, and every completion date.
; Used by clearhead.nvim to toggle states and count progress.

((state [
  (state_not_started)
  (state_completed)
  (state_in_progress)
  (state_blocked)
  (state_cancelled)
] @state))

(completed_date) @date
