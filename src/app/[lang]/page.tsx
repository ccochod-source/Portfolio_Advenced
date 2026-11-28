import { Footer } from "@/components/Footer";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { AvatarLayerLazy } from "@/components/three/avatar/AvatarLayerLazy";
import { HomeProjectPrefetch } from "@/components/sections/HomeProjectPrefetch";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { ProjectGrid } from "@/components/sections/ProjectGrid";
import { Skills } from "@/components/sections/Skills";
import { journey } from "@/content/journey";
import { featuredProjects, otherProjects, projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { getDictionary, getLocale } from "./dictionaries";

const projectMedia = [...new Set(projects.flatMap((project) => [
  ...project.images.map((image) => image.src),
  ...(project.cinematic ? [project.cinematic.src] : []),
]))].join(" ");

export default async function Home() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none" data-project-media={projectMedia}>
        <HomeProjectPrefetch paths={projects.map((project) => `/${lang}/projets/${project.slug}`)} />
        <Hero lang={lang} copy={dict.hero} />
        <FeaturedProjects id="projets" index="02" lang={lang} copy={dict.projects} hud={dict.hud.sections.selectedWork} projects={featuredProjects} />
        <ProjectGrid index="03" lang={lang} copy={dict.projects} hud={dict.hud.sections.projectGrid} projects={otherProjects} />
        <Skills id="stack" index="04" lang={lang} copy={dict.skills} hud={dict.hud.sections.stack} skills={skills} />
        <Journey id="parcours" lang={lang} copy={dict.journey} hud={dict.hud.sections.journey} steps={journey} />
      </main>
      <Footer />
      <AvatarLayerLazy />
    </>
  );
}
