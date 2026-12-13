<?php

namespace Database\Seeders;

use App\Models\FocusArea;
use App\Models\ThematicArea;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class Article4ThematicAreasSeeder extends Seeder
{
    /**
     * Seed Article 4 Thematic Areas and Areas of Focus.
     */
    public function run(): void
    {
        $thematicData = [
            [
                'name' => 'Technology and Society',
                'slug' => 'technology-and-society',
                'icon' => 'Cpu',
                'display_order' => 1,
                'definition' => "Technology and Society focuses on the relationship between technological development and social wellbeing. It promotes the responsible, inclusive and ethical use of technology to advance social development, innovation and community empowerment.\n\nThe Organisation recognises technology as a tool for social transformation, advocacy, education, protection and public participation.",
                'description' => 'Advancing responsible, ethical and inclusive technology for public welfare, community empowerment and human rights.',
                'focus_areas' => [
                    [
                        'name' => 'Digital Rights and Safety',
                        'slug' => 'digital-rights-and-safety',
                        'description' => 'Promoting awareness and protection of digital rights, online safety, privacy and data protection.',
                        'display_order' => 1,
                    ],
                    [
                        'name' => 'Cybersecurity and Digital Literacy',
                        'slug' => 'cybersecurity-and-digital-literacy',
                        'description' => 'Educating communities on cybersecurity, responsible technology use, digital skills and emerging technological threats.',
                        'display_order' => 2,
                    ],
                    [
                        'name' => 'Technology and Innovation',
                        'slug' => 'technology-and-innovation',
                        'description' => 'Promoting innovation, digital solutions and technology-driven approaches to addressing community challenges.',
                        'display_order' => 3,
                    ],
                    [
                        'name' => 'Digital Inclusion',
                        'slug' => 'digital-inclusion',
                        'description' => 'Advocating for equitable access to technology, digital information and opportunities.',
                        'display_order' => 4,
                    ],
                    [
                        'name' => 'Gender-Based Violence (GBV)',
                        'slug' => 'gender-based-violence-gbv',
                        'description' => 'Promoting prevention, awareness, protection, advocacy and referral services addressing gender-based violence, including online harassment, cyberbullying, technology-facilitated abuse, sexual exploitation and other forms of violence.',
                        'display_order' => 5,
                    ],
                    [
                        'name' => 'Digital Rights and Technology',
                        'slug' => 'digital-rights-and-technology',
                        'description' => 'Promoting the protection of human rights in the digital environment and addressing abuses arising from the misuse of technology.',
                        'display_order' => 6,
                    ],
                ],
            ],
            [
                'name' => 'Good Governance and Leadership',
                'slug' => 'good-governance-and-leadership',
                'icon' => 'ShieldCheck',
                'display_order' => 2,
                'definition' => "Good Governance and Leadership focuses on promoting transparency, accountability, democratic participation, ethical leadership and responsible decision-making in public institutions and society.\n\nThe Organisation seeks to strengthen citizen participation and develop responsible leaders who contribute to democratic governance and social transformation.",
                'description' => 'Strengthening citizen oversight, institutional integrity, youth civic agency and democratic accountability.',
                'focus_areas' => [
                    [
                        'name' => 'Social Accountability',
                        'slug' => 'social-accountability',
                        'description' => 'Promoting transparency, public oversight, responsible use of public resources and accountability in governance.',
                        'display_order' => 1,
                    ],
                    [
                        'name' => 'Democratic Participation',
                        'slug' => 'democratic-participation',
                        'description' => 'Encouraging meaningful citizen participation in democratic processes, public affairs and policy development.',
                        'display_order' => 2,
                    ],
                    [
                        'name' => 'Youth Leadership and Empowerment',
                        'slug' => 'youth-leadership-and-empowerment',
                        'description' => 'Developing ethical, responsible and transformative leadership among young people.',
                        'display_order' => 3,
                    ],
                    [
                        'name' => 'Civic Education and Engagement',
                        'slug' => 'civic-education-and-engagement',
                        'description' => 'Increasing public awareness of governance, constitutional rights, democratic responsibilities and civic processes.',
                        'display_order' => 4,
                    ],
                    [
                        'name' => 'Leadership Integrity and Ethics',
                        'slug' => 'leadership-integrity-and-ethics',
                        'description' => 'Promoting integrity, responsible leadership, professionalism and ethical decision-making.',
                        'display_order' => 5,
                    ],
                    [
                        'name' => 'Policy Advocacy',
                        'slug' => 'policy-advocacy',
                        'description' => 'Supporting evidence-based advocacy, research and constructive engagement with public institutions.',
                        'display_order' => 6,
                    ],
                ],
            ],
            [
                'name' => 'Culture and Heritage',
                'slug' => 'culture-and-heritage',
                'icon' => 'Landmark',
                'display_order' => 3,
                'definition' => "Culture and Heritage focuses on the protection, preservation, promotion and development of cultural identity, traditions, historical heritage and artistic expression.\n\nThe Organisation recognises culture as an important foundation for identity, social cohesion, creativity and community development.",
                'description' => 'Preserving identity, championing creative expression, protecting historical heritage and fostering intercultural dialogue.',
                'focus_areas' => [
                    [
                        'name' => 'Cultural Identity and Preservation',
                        'slug' => 'cultural-identity-and-preservation',
                        'description' => 'Promoting appreciation, documentation and preservation of cultural traditions, languages and identities.',
                        'display_order' => 1,
                    ],
                    [
                        'name' => 'Arts and Creative Expression',
                        'slug' => 'arts-and-creative-expression',
                        'description' => 'Supporting artistic talent, creativity and cultural expression through arts, music, literature, performance and other creative platforms.',
                        'display_order' => 2,
                    ],
                    [
                        'name' => 'Cultural Heritage Protection',
                        'slug' => 'cultural-heritage-protection',
                        'description' => 'Promoting the protection and preservation of historical sites, monuments, artefacts and intangible cultural heritage.',
                        'display_order' => 3,
                    ],
                    [
                        'name' => 'Cultural Development and Entrepreneurship',
                        'slug' => 'cultural-development-and-entrepreneurship',
                        'description' => 'Supporting creative industries, cultural innovation and entrepreneurship as opportunities for social and economic development.',
                        'display_order' => 4,
                    ],
                    [
                        'name' => 'Cultural Awareness and Exchange',
                        'slug' => 'cultural-awareness-and-exchange',
                        'description' => 'Promoting intercultural dialogue, diversity, understanding and appreciation of different communities.',
                        'display_order' => 5,
                    ],
                ],
            ],
        ];

        foreach ($thematicData as $tData) {
            $focusAreas = $tData['focus_areas'];
            unset($tData['focus_areas']);

            $thematicArea = ThematicArea::updateOrCreate(
                ['slug' => $tData['slug']],
                $tData
            );

            foreach ($focusAreas as $faData) {
                FocusArea::updateOrCreate(
                    [
                        'thematic_area_id' => $thematicArea->id,
                        'slug' => $faData['slug'],
                    ],
                    [
                        'name' => $faData['name'],
                        'description' => $faData['description'],
                        'display_order' => $faData['display_order'],
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}

