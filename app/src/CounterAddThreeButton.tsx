export default function CounterAddThreeButton({
  onAddThree,
}: {
  onAddThree: () => void;
}) {
  return (
    <button type="button" className="counter" onClick={onAddThree}>
      Add 3
    </button>
  );
}
