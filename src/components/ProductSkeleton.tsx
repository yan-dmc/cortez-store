// Enquanto a camiseta carrega: o mesmo desenho da página do produto,
// com blocos no lugar das imagens e dos textos (a página não "pula").

export function ProductSkeleton() {
  const bar = "rounded-[2px] bg-pedra";
  return (
    <div aria-busy="true" aria-label="Carregando a camiseta" className="grid gap-6 pb-16 lg:page-x lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:pt-6 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-16">
      <div className="min-w-0 pt-4 lg:pt-0">
        <div className="flex gap-2 overflow-hidden px-5 lg:grid lg:grid-cols-2 lg:px-0">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="studio aspect-[4/5] w-[86%] shrink-0 rounded-[2px] lg:w-auto" />
          ))}
        </div>
      </div>
      <div className="page-x lg:px-0">
        <div className={`hidden h-4 w-40 lg:block ${bar}`} />
        <div className={`h-11 w-48 lg:mt-5 ${bar}`} />
        <div className={`mt-3 h-4 w-56 ${bar}`} />
        <div className={`mt-5 h-8 w-32 ${bar}`} />
        <div className="mt-8 flex gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="size-12 rounded-full bg-pedra" />
          ))}
        </div>
        <div className="mt-8 grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-12 ${bar}`} />
          ))}
        </div>
        <div className="mt-9 h-14 rounded-full bg-pedra" />
      </div>
    </div>
  );
}
