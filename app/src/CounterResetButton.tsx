export function CounterResetButton({ onReset }: { onReset: () => void }) {
  return <button type="button" onClick={onReset}>Reset</button>
}
