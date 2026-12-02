/** Спам ботод зориулсан нуусан талбар. Хүн харахгүй, дэлгэц уншигч алгасна. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Вэбсайт
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
