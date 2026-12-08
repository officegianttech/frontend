import { ArrowRightIcon } from "@phosphor-icons/react";
import { companyControls } from "@/features/home/data";
import { corporateUrl } from "@/shared/lib/apps";

export function Companies() {
  return (
    <section id="companies" className="scroll-mt-20 bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-10">
        <div className="max-w-xl">
          <p className="text-sm text-white/55">For companies</p>
          <h2 className="mt-3 text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]">
            The same supplies, with the controls an office needs.
          </h2>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2">
          {companyControls.map((item, index) => (
            <li key={item.title} className="bg-navy p-6">
              <p className="text-sm text-primary">0{index + 1}</p>
              <p className="mt-3 text-lg">{item.title}</p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-white/65">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
        <a
          href={corporateUrl("/signup/corporate")}
          className="mt-10 inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-white hover:bg-[#e56000]"
        >
          Open a company account
          <ArrowRightIcon className="size-3.5" />
        </a>
      </div>
    </section>
  );
}
