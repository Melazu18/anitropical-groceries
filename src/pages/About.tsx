import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Heart, Leaf, Star, Users } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import heroImage from '@/assets/ingredients/hero-ingredients.svg';

const About = () => {
  const { t } = useTranslation();

  const values = [
    {
      icon: Heart,
      title: t('about.story.title'),
      content: t('about.story.content'),
    },
    {
      icon: Star,
      title: t('about.mission.title'),
      content: t('about.mission.content'),
    },
    {
      icon: Leaf,
      title: t('about.quality.title'),
      content: t('about.quality.content'),
    },
    {
      icon: Users,
      title: t('about.community.title'),
      content: t('about.community.content'),
    },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="relative h-[40vh] md:h-[50vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-foreground/70" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center text-background"
        >
          <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
            {t('about.title')}
          </h1>
          <p className="text-xl md:text-2xl text-background/80 max-w-2xl mx-auto px-4">
            {t('about.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="container-app">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card-african p-8"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-4">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-display font-semibold mb-3">
                  {value.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {value.content}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="section-padding bg-muted">
        <div className="container-app text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Shop fresh Tropical Groceries today!
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From leafy greens and tubers to spices and pantry staples, we make it
              easier to cook the meals you love with the ingredients you trust.
            </p>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
