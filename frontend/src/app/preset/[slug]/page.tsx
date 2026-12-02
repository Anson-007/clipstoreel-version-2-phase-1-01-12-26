import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_TEMPLATES, getTemplateConfig } from "../../../data/templates";
import { DynamicPresetClient } from "../../../components/DynamicPresetClient";

export function generateStaticParams() {
  return ALL_TEMPLATES.map((tpl) => ({ slug: tpl.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tpl = getTemplateConfig(slug);
  if (!tpl) {
    return { title: "Template Not Found | Clips to Reel" };
  }
  return {
    title: `${tpl.title} — Reel Template | Clips to Reel`,
    description: `${tpl.subtitle}. Customize ${tpl.requiredMediaLabel} with ${tpl.bpm} beat-synced cuts and instant in-browser export.`,
  };
}

export default async function DynamicPresetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tpl = getTemplateConfig(slug);
  if (!tpl) {
    notFound();
  }
  return <DynamicPresetClient slug={slug} />;
}
