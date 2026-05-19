import { ArrowRight, BarChart3, Dumbbell, ShieldCheck, Users, CheckCircle, TrendingUp, Lock, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Hero Section */}
      <section
        className="relative flex min-h-screen items-center overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(7,7,7,0.94) 0%, rgba(7,7,7,0.78) 46%, rgba(7,7,7,0.34) 100%), url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80')"
        }}
      >
        <div className="absolute left-0 right-0 top-0 z-10 border-b border-white/10 bg-black/30 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-ember p-2 text-black">
                <Dumbbell className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold">GymPro Manager</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-semibold text-zinc-300 hover:text-white">
                Connexion
              </Link>
              <Link to="/register">
                <Button size="sm">Rejoindre</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1 text-sm font-semibold text-ember">
              Gestion fitness sans prise de tête avec les feuilles de calcul
            </p>
            <h1 className="text-5xl font-black leading-tight tracking-normal sm:text-6xl lg:text-7xl">GymPro Manager</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
              Gérez les membres, coachs, paiements, abonnements, plans d'entraînement, factures et rappels depuis un seul espace de travail administratif performant.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login">
                <Button size="lg">
                  Ouvrir le tableau de bord <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="lg">Créer un compte membre</Button>
              </Link>
            </div>
          </div>

          <div className="mt-16 grid gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, label: 'CRM Membres', value: 'CRUD, photos, recherche' },
              { icon: ShieldCheck, label: 'Abonnements', value: 'Renouvellements et expiration' },
              { icon: BarChart3, label: 'Revenus', value: 'Graphiques et factures' },
              { icon: Dumbbell, label: 'Plans d\'entraînement', value: 'Suivi coach vers membre' }
            ].map((item) => (
              <div key={item.label} className="glass-panel rounded-xl p-4">
                <item.icon className="mb-3 h-5 w-5 text-ember" />
                <p className="font-semibold">{item.label}</p>
                <p className="mt-1 text-sm text-zinc-400">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-zinc-950 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-black text-white sm:text-5xl">Fonctionnalités puissantes pour votre salle</h2>
            <p className="mt-4 text-lg text-zinc-400">Tout ce dont vous avez besoin pour gérer efficacement votre gymnase</p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users, title: 'Gestion complète des membres', desc: 'Gérez les profils, photos, coordonnées et historique d\'adhésion de vos membres en un seul endroit' },
              { icon: TrendingUp, title: 'Suivi des revenus en temps réel', desc: 'Visualisez les tendances de paiement, les revenus mensuels et les factures impayées au coup d\'œil' },
              { icon: ShieldCheck, title: 'Abonnements simplifiés', desc: 'Gérez les renouvellements d\'abonnement, les expirations et les statuts d\'adhésion automatiquement' },
              { icon: Dumbbell, title: 'Plans d\'entraînement personnalisés', desc: 'Les coachs créent et attribuent des plans d\'entraînement, les membres suivent leur progression' },
              { icon: Lock, title: 'Contrôle d\'accès basé sur les rôles', desc: 'Administrateurs, coachs et membres ont accès uniquement aux données pertinentes pour leur rôle' },
              { icon: Clock, title: 'Notifications et rappels', desc: 'Rappels automatiques pour les renouvellements d\'abonnement, les séances et les paiements' }
            ].map((feature, index) => (
              <div key={index} className="glass-panel rounded-xl p-6">
                <feature.icon className="mb-4 h-8 w-8 text-ember" />
                <h3 className="mb-2 text-lg font-bold text-white">{feature.title}</h3>
                <p className="text-zinc-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-black/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: CheckCircle, title: 'Gain de temps', desc: 'Automatisez les tâches répétitives et concentrez-vous sur la croissance de votre salle' },
              { icon: TrendingUp, title: 'Augmentez vos revenus', desc: 'Mieux suivre les paiements et réduire les impayés pour augmenter la rentabilité' },
              { icon: Users, title: 'Meilleur service client', desc: 'Offrez une meilleure expérience à vos membres avec des notifications et un suivi personnalisé' },
              { icon: BarChart3, title: 'Analyse précise', desc: 'Obtenez des insights clairs sur les performances de votre salle avec des rapports détaillés' },
              { icon: Lock, title: 'Sécurité garantie', desc: 'Vos données sont protégées avec un contrôle d\'accès granulaire et des normes de sécurité élevées' },
              { icon: Clock, title: 'Opérations 24/7', desc: 'Accédez à votre salle depuis n\'importe où, n\'importe quand avec une plateforme en ligne fiable' }
            ].map((benefit, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex-shrink-0">
                  <benefit.icon className="h-6 w-6 text-ember" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{benefit.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-ember/10 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-4xl font-black text-white">Prêt à transformer votre salle?</h2>
          <p className="mt-4 text-lg text-zinc-300">
            Rejoignez des centaines de salles utilisant GymPro Manager pour gérer efficacement leurs opérations.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="bg-ember hover:bg-ember/90">
                Commencer maintenant <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Se connecter
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
