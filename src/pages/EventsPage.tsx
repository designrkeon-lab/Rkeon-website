import { Calendar, MapPin, Users } from 'lucide-react';

const EVENTS = [
  {
    date: '04 Sep 2021',
    title: "R'Keon Life Sciences at AIOC Event, Bangalore",
    location: 'Bangalore, India',
    description:
      "R'Keon Life Sciences team represented the brand at AIOC (All India Ophthalmological Conference), highlighting breakthroughs in ophthalmic pharmaceuticals and fostering industry collaboration.",
    tag: 'Conference',
  },
  {
    date: '04 Sep 2021',
    title: "R'Keon Life Sciences Bihar Team Felicitation",
    location: 'Bihar, India',
    description:
      "Felicitating the R'Keon Life Sciences Bihar Team for being an essential part of our organization's journey and success. We are eternally grateful for the dedication and passion they have shown.",
    tag: 'Team Event',
  },
  {
    date: '09 Mar 2021',
    title: "Celebrating Women's Day",
    location: 'Pan-India',
    description:
      "We celebrate the strength, resilience, and achievements of women across the globe. It's a day to honor their contributions in every sphere of life and to recognize the importance of gender equality.",
    tag: 'Celebration',
  },
];

export function EventsPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#E7DFE4] bg-[#FAF8F9] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">Events</p>
          <h1 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
            R&apos;Keon Life Sciences Team
          </h1>
          <div className="mx-auto mt-4 h-0.5 w-20 bg-[#A6873E]" />
          <p className="mt-4 text-base text-[#554F56] max-w-2xl mx-auto">
            R&apos;Keon Life Sciences has proudly led past events, highlighting our breakthroughs
            in ophthalmic pharmaceuticals and fostering industry collaboration.
          </p>
        </div>
      </section>

      {/* Events list */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">Recent Events</p>
            <h2 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
              Past highlights from our team
            </h2>
          </div>

          <div className="space-y-6">
            {EVENTS.map((event, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[#E7DFE4] bg-white p-7 flex flex-col sm:flex-row gap-6"
              >
                {/* Date block */}
                <div className="shrink-0 flex flex-col items-center justify-center rounded-xl bg-[#7A245E] text-white w-20 h-20 text-center">
                  <span className="text-xs font-bold uppercase tracking-wide">
                    {event.date.split(' ')[1]} {event.date.split(' ')[2]}
                  </span>
                  <span className="text-3xl font-extrabold leading-tight">
                    {event.date.split(' ')[0]}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="rounded-full bg-[#F7F1F5] px-3 py-0.5 text-[11px] font-bold text-[#7A245E]">
                      {event.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1D1B1E]">{event.title}</h3>
                  <div className="mt-1.5 flex items-center gap-4 text-xs text-[#554F56]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {event.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {event.location}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#554F56]">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-2xl bg-[#FAF8F9] border border-[#E7DFE4] p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-[#7A245E] mb-3" />
            <h3 className="text-lg font-bold text-[#1D1B1E]">Be Part of Our Next Event</h3>
            <p className="mt-2 text-sm text-[#554F56] max-w-md mx-auto">
              Stay connected with R&apos;Keon Life Sciences for upcoming conferences, CMEs, and
              team events across India.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
