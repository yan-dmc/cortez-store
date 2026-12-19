// "A lâmina": a haste do "t" do logotipo vira uma linha dourada que desce
// pela página, do punho à ponta. Só aparece em telas grandes.
export function Blade() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 lg:block">
      <div className="absolute top-0 bottom-[60px] left-[44px] w-px bg-bronze/55" />
      <div className="absolute top-[30px] left-[30px] h-[3px] w-[29px] bg-bronze" />
      <div className="absolute top-[14px] left-[40px] size-[9px] rotate-45 bg-bronze" />
      <div className="absolute bottom-[40px] left-[37px] h-0 w-0 border-x-[7.5px] border-t-[20px] border-x-transparent border-t-bronze/55" />
    </div>
  );
}
