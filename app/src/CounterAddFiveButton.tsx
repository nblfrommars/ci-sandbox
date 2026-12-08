export default function CounterAddFiveButton({
  onAddFive,
}: {
  onAddFive: () => void;
}) {
  return (
    <button type="button" className="counter" onClick={onAddFive}>
      Add 5
    </button>
  );
}
