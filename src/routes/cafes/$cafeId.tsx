import { createFileRoute, notFound } from "@tanstack/react-router";
import { cafes } from "~/data/cafes";
import { CafeDetail } from "~/components/CafeDetail";

export const Route = createFileRoute("/cafes/$cafeId")({
  loader: async ({ params }) => {
    const cafe = cafes.find((c) => c.id === params.cafeId);
    if (!cafe) throw notFound();
    return { cafe };
  },
  head: ({ loaderData }) => {
    const cafe = loaderData?.cafe;
    if (!cafe) return {};
    return {
      meta: [
        { title: `${cafe.name} — MissBean` },
        {
          name: "description",
          content: cafe.shortDescription,
        },
        { property: "og:title", content: `${cafe.name} — MissBean` },
        { property: "og:description", content: cafe.shortDescription },
        { property: "og:image", content: cafe.imageUrl },
      ],
    };
  },
  component: CafeDetailPage,
});

function CafeDetailPage() {
  const { cafe } = Route.useLoaderData();
  return <CafeDetail cafe={cafe} />;
}
