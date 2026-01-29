import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';

const Contact = () => {
  const { t } = useTranslation();

  const contactInfo = [
    {
      icon: Phone,
      label: t('contact.phone'),
      value: '+46 76 744 23 09',
      href: 'tel:+46767442309',
    },
    {
      icon: Mail,
      label: t('contact.email'),
      value: 'hello@aniafrik.se',
      href: 'mailto:hello@aniafrik.se',
    },
    {
      icon: MessageCircle,
      label: t('contact.whatsapp'),
      value: '+46 76 744 23 09',
      href: 'https://wa.me/46767442309',
    },
    {
      icon: MapPin,
      label: t('contact.address'),
      value: 'Stockholm, Sweden (Online/Remote)',
      href: null,
    },
    {
      icon: Clock,
      label: t('contact.hours'),
      value: 'Mon-Sat: 10:00 - 20:00',
      href: null,
    },
  ];

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-app">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              {t('contact.title')}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('contact.subtitle')}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                  className="card-african p-6 flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <info.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{info.label}</h3>
                    {info.href ? (
                      <a
                        href={info.href}
                        className="text-muted-foreground hover:text-primary transition-colors"
                        target={info.href.startsWith('http') ? '_blank' : undefined}
                        rel={info.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      >
                        {info.value}
                      </a>
                    ) : (
                      <p className="text-muted-foreground">{info.value}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* WhatsApp CTA & Delivery Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              {/* WhatsApp Card */}
              <div className="card-african p-8 gradient-cta text-secondary-foreground">
                <MessageCircle className="h-12 w-12 mb-4" />
                <h2 className="text-2xl font-display font-bold mb-2">
                  {t('contact.getInTouch')}
                </h2>
                <p className="mb-6 opacity-90">
                  The fastest way to reach us is through WhatsApp. We typically
                  respond within minutes!
                </p>
                <a
                  href="https://wa.me/46767442309"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90">
                    <MessageCircle className="h-5 w-5 mr-2" />
                    Chat on WhatsApp
                  </Button>
                </a>
              </div>

              {/* Delivery Info */}
              <div className="card-african p-8">
                <MapPin className="h-12 w-12 text-primary mb-4" />
                <h2 className="text-2xl font-display font-bold mb-2">
                  {t('contact.deliveryAreas')}
                </h2>
                <p className="text-muted-foreground mb-4">
                  {t('contact.deliveryInfo')}
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Stockholm - Free delivery over 500 SEK
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Nationwide - Posted delivery available
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    In-person delivery - Extra charges apply
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
