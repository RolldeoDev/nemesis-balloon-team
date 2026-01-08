import { getTrustStats } from '@/lib/services/settings';

export default async function TrustIndicators() {
  const trustStats = await getTrustStats();

  const stats = [
    { ...trustStats.stat1 },
    { ...trustStats.stat2 },
    { ...trustStats.stat3 },
    { ...trustStats.stat4 },
  ];

  return (
    <section className="relative py-16 lg:py-20 overflow-hidden">
      {/* Warm gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fcd34d 100%)'
        }}
      />

      <div className="container-wide relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="glass rounded-2xl p-6 lg:p-8 text-center"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Value */}
              <div className="font-heading text-4xl lg:text-5xl text-earth-800 mb-2">
                {stat.value}
              </div>

              {/* Label */}
              <p className="text-earth-600 text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
