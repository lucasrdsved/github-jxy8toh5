# Bolt's Journal

## 2024-05-22 - React Interval Optimization
**Learning:** `useEffect` dependencies for intervals often include the state being updated, causing unnecessary teardown/setup of the interval on every tick.
**Action:** Use functional state updates (`setCount(prev => prev - 1)`) to remove the state dependency from the effect, ensuring the interval persists stable throughout its lifecycle.
