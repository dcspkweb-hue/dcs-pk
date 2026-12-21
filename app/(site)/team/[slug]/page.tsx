import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTeam, getTeamMemberBySlug, getSettings, toPlain } from '@/lib/data';
import TeamMemberDetailClient, { TeamMemberData } from '@/components/TeamMemberDetailClient';
import JsonLd from '@/components/JsonLd';
import { getCanonicalUrl, seoTitle, seoDescription, personSchema, breadcrumbSchema } from '@/lib/seo';

export const revalidate = 60;

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const team = await getTeam();
  return team.map((m: any) => ({ slug: m.slug || m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const member = await getTeamMemberBySlug(params.slug);
  if (!member) return { title: { absolute: 'Team Member Not Found | Dream Cyber Security' } };
  const title = seoTitle(`${String(member.name).trim()}, ${String(member.designation).trim()}`);
  const description = seoDescription(
    member.bio || `${member.name} is ${member.designation} at Dream Cyber Security, Gulberg II, Lahore.`
  );
  return {
    title: { absolute: title },
    description,
    openGraph: {
      type: 'profile',
      title,
      description,
      images: member.photo ? [{ url: member.photo }] : [],
    },
    alternates: {
      canonical: getCanonicalUrl(`/team/${params.slug}`),
    },
  };
}

export default async function TeamMemberPage({ params }: Props) {
  const [member, allTeam, settings] = await Promise.all([
    getTeamMemberBySlug(params.slug),
    getTeam(),
    getSettings(),
  ]);

  if (!member) notFound();

  const memberSlug = member.slug || params.slug;

  return (
    <>
    <JsonLd
      data={[
        personSchema({
          name: String(member.name).trim(),
          slug: memberSlug,
          jobTitle: member.designation,
          description: member.bio,
          image: member.photo,
        }),
        breadcrumbSchema([
          { name: 'Team', path: '/team' },
          { name: String(member.name).trim(), path: `/team/${memberSlug}` },
        ]),
      ]}
    />
    <TeamMemberDetailClient
      member={toPlain(member) as TeamMemberData}
      allTeam={toPlain(allTeam) as TeamMemberData[]}
      whatsappNumber={settings.whatsapp_number}
    />
    </>
  );
}
