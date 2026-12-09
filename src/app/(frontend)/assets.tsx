import Image from "next/image"
import type { Currency } from "@/lib/korva"
const dimensions: Record<string, number[]> = {'d15c1.svg': [26.0, 26.0], 'cae39.svg': [26.0, 26.0], '61eff.svg': [26.0, 3.64], '32ea7.svg': [26.0, 3.64], '93fb1.svg': [26.0, 3.64], 'eb0a5.svg': [26.0, 4.16], 'fe9c5.svg': [13.0, 14.56], '31209.svg': [26.0, 26.0], '1d68a.svg': [2.34, 2.34], '8de48.svg': [2.34, 2.34], 'e1167.svg': [2.34, 2.34], '8d074.svg': [2.34, 2.34], '470cc.svg': [2.34, 2.34], '9f31d.svg': [2.34, 2.34], '54dfe.svg': [2.34, 2.34], '7c0c8.svg': [2.34, 2.34], 'a7366.svg': [26.0, 26.0], '3587a.svg': [28.9416, 28.9416], 'af2da.svg': [27.4708, 27.4708], 'a59bc.svg': [26.0, 26.0], '10df1.svg': [26.0, 26.0], 'c1bc4.svg': [20.0, 20.0], 'f8ea7.svg': [6.7, 20.0], 'e502e.svg': [6.6, 20.0], '50cdd.svg': [6.7, 20.0], 'e04eb.svg': [20.0, 20.0], 'c3168.svg': [20.0, 2.8], '29806.svg': [20.0, 2.8], 'b5c5e.svg': [20.0, 2.8], '04ed5.svg': [20.0, 3.2], '3d7cd.svg': [10.0, 11.2], 'd7028.svg': [20.0, 20.0], '99488.svg': [1.8, 1.8], '68f61.svg': [1.8, 1.8], 'a268b.svg': [1.8, 1.8], '0fd98.svg': [1.8, 1.8], 'aa4e1.svg': [20.0, 20.0], '4512c.svg': [22.2627, 22.2627], '2ad7d.svg': [21.1314, 21.1314], 'bc9a2.svg': [20.0, 20.0], 'ba97e.svg': [20.0, 20.0], '1f594.svg': [20.0, 20.0], '902a3.svg': [20.0, 20.0], 'c0484.svg': [24.0, 24.0], '6b862.svg': [24.0, 24.0], 'b8aba.svg': [24.0, 24.0], 'da47b.svg': [24.0, 24.0], '40ecf.svg': [20.0, 20.0], '2a262.svg': [20.0, 20.0], '303bb.svg': [20.0, 20.0], '11ff8.svg': [20.0, 20.0], 'e38df.svg': [24.0, 24.0], 'ab13b.svg': [24.0, 24.0], '9d191.svg': [24.0, 24.0], '7728b.svg': [24.0, 24.0], '01aa5.svg': [24.0, 24.0], '5c079.svg': [20.0, 20.0], '326c0.svg': [20.0, 20.0], 'a17d1.svg': [20.0, 20.0], 'c8942.svg': [20.0, 20.0], '6e009.svg': [24.0, 24.0], '9bd09.svg': [24.0, 24.0], 'a50c9.svg': [24.0, 24.0], '0b8a8.svg': [24.0, 24.0], 'ae434.svg': [24.0, 24.0], 'e7ff4.svg': [24.0, 24.0], '25e97.svg': [24.0, 24.0], '6c247.svg': [24.0, 24.0], 'ecf7d.svg': [24.0, 24.0], '36cee.svg': [20.0, 20.0], '5ef43.svg': [20.0, 20.0], '24dce.svg': [20.0, 20.0], '54a9f.svg': [20.0, 20.0]}
export function Icon({ file }: { file: string }) { const [width, height] = dimensions[file] ?? [20,20]; return <Image unoptimized src={`/korva/${file}`} width={width} height={height} alt="" /> }
function Layer({ file }: { file: string }) { return <span className="absolute inset-0"><Icon file={file} /></span> }
export function Flag({currency, large = false}: {currency: Currency; large?: boolean}) {
if (currency === "USD" && large === true) return (
<div className="border border-[#e6e9ef] border-solid content-stretch flex flex-col items-start justify-center overflow-clip p-px relative rounded-[9999px] shrink-0 size-[28px]">
<div className="flex-[1_0_0] min-h-px relative w-[26px]">
<div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
<div className="absolute contents inset-0">
<div className="absolute contents inset-0">
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="cae39.svg" />
</div>
<div className="absolute inset-[0_0_86%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="61eff.svg" />
</div>
<div className="absolute inset-[28%_0_58%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-7.28px] mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="32ea7.svg" />
</div>
<div className="absolute inset-[56%_0_30%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-14.56px] mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="93fb1.svg" />
</div>
<div className="absolute inset-[84%_0_0_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-21.84px] mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="eb0a5.svg" />
</div>
<div className="absolute bottom-[44%] left-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px] right-1/2 top-0" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="fe9c5.svg" />
</div>
</div>
</div>
</div>
</div>
</div>
)
if (currency === "EUR" && large === true) return (
<div className="border border-[#e6e9ef] border-solid content-stretch flex flex-col items-start justify-center overflow-clip p-px relative rounded-[9999px] shrink-0 size-[28px]">
<div className="flex-[1_0_0] min-h-px relative w-[26px]">
<div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
<Layer file="31209.svg" />
<div className="absolute inset-[18%_45.5%_73%_45.5%]">
<Layer file="1d68a.svg" />
</div>
<div className="absolute inset-[73%_45.5%_18%_45.5%]">
<Layer file="8de48.svg" />
</div>
<div className="absolute inset-[45.5%_73%_45.5%_18%]">
<Layer file="e1167.svg" />
</div>
<div className="absolute inset-[45.5%_18%_45.5%_73%]">
<Layer file="8d074.svg" />
</div>
<div className="absolute inset-[26%_65%_65%_26%]">
<Layer file="470cc.svg" />
</div>
<div className="absolute inset-[26%_26%_65%_65%]">
<Layer file="9f31d.svg" />
</div>
<div className="absolute inset-[65%_65%_26%_26%]">
<Layer file="54dfe.svg" />
</div>
<div className="absolute inset-[65%_26%_26%_65%]">
<Layer file="7c0c8.svg" />
</div>
</div>
</div>
</div>
)
if (currency === "GBP" && large === true) return (
<div className="border border-[#e6e9ef] border-solid content-stretch flex flex-col items-start justify-center overflow-clip p-px relative rounded-[9999px] shrink-0 size-[28px]">
<div className="flex-[1_0_0] min-h-px relative w-[26px]">
<div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
<div className="absolute contents inset-0">
<div className="absolute contents inset-0">
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="a7366.svg" />
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<div className="absolute inset-[-5.66%]">
<Layer file="3587a.svg" />
</div>
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<div className="absolute inset-[-2.83%]">
<Layer file="af2da.svg" />
</div>
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="a59bc.svg" />
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[26px_26px]" style={{ maskImage: `url("/korva/d15c1.svg")` }}>
<Layer file="10df1.svg" />
</div>
</div>
</div>
</div>
</div>
</div>
)
if (currency === "NGN" && large === false) return (
<div className="content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[9999px] shrink-0 size-[20px]">
<div className="flex-[1_0_0] min-h-px overflow-clip relative w-[20px]">
<div className="absolute contents inset-0">
<div className="absolute contents inset-0">
<div className="absolute inset-[0_66.5%_0_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="f8ea7.svg" />
</div>
<div className="absolute inset-[0_33.5%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-6.7px_0px] mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="e502e.svg" />
</div>
<div className="absolute inset-[0_0_0_66.5%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-13.3px_0px] mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="50cdd.svg" />
</div>
</div>
</div>
</div>
</div>
)
if (currency === "USD" && large === false) return (
<div className="content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[9999px] shrink-0 size-[20px]">
<div className="flex-[1_0_0] min-h-px overflow-clip relative w-[20px]">
<div className="absolute contents inset-0">
<div className="absolute contents inset-0">
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="e04eb.svg" />
</div>
<div className="absolute inset-[0_0_86%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="c3168.svg" />
</div>
<div className="absolute inset-[28%_0_58%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-5.6px] mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="29806.svg" />
</div>
<div className="absolute inset-[56%_0_30%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-11.2px] mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="b5c5e.svg" />
</div>
<div className="absolute inset-[84%_0_0_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-16.8px] mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="04ed5.svg" />
</div>
<div className="absolute bottom-[44%] left-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px] right-1/2 top-0" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="3d7cd.svg" />
</div>
</div>
</div>
</div>
</div>
)
if (currency === "EUR" && large === false) return (
<div className="content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[9999px] shrink-0 size-[20px]">
<div className="flex-[1_0_0] min-h-px overflow-clip relative w-[20px]">
<Layer file="d7028.svg" />
<div className="absolute inset-[18%_45.5%_73%_45.5%]">
<Layer file="99488.svg" />
</div>
<div className="absolute inset-[73%_45.5%_18%_45.5%]">
<Layer file="68f61.svg" />
</div>
<div className="absolute inset-[45.5%_73%_45.5%_18%]">
<Layer file="a268b.svg" />
</div>
<div className="absolute inset-[45.5%_18%_45.5%_73%]">
<Layer file="0fd98.svg" />
</div>
</div>
</div>
)
if (currency === "GBP" && large === false) return (
<div className="content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[9999px] shrink-0 size-[20px]">
<div className="flex-[1_0_0] min-h-px overflow-clip relative w-[20px]">
<div className="absolute contents inset-0">
<div className="absolute contents inset-0">
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="aa4e1.svg" />
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<div className="absolute inset-[-5.66%]">
<Layer file="4512c.svg" />
</div>
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<div className="absolute inset-[-2.83%]">
<Layer file="2ad7d.svg" />
</div>
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="bc9a2.svg" />
</div>
<div className="absolute inset-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[20px_20px]" style={{ maskImage: `url("/korva/c1bc4.svg")` }}>
<Layer file="ba97e.svg" />
</div>
</div>
</div>
</div>
</div>
)
return large ? <Flag currency={currency} /> : null
}
