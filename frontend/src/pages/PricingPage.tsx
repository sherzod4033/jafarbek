import { Link } from 'react-router-dom';

type Plan = {
  name: string;
  price: string;
  period: string;
  subtitle: string;
  discount?: string;
  cta: string;
  ctaTo: string;
  isFeatured?: boolean;
  incrementalFeatures: string[];
};

const plans: Plan[] = [
  {
    name: 'Старт',
    price: '$39',
    period: '/мес',
    subtitle: 'Для небольших команд, запускающих базовые HR-процессы.',
    cta: 'Выбрать Старт',
    ctaTo: '/login',
    incrementalFeatures: [
      'До 50 активных сотрудников',
      'Базовые шаблоны чек-листов для онбординга',
      'Назначение обязательных курсов и напоминания'
    ]
  },
  {
    name: 'Рост',
    price: '$89',
    period: '/мес',
    subtitle: 'Для команд, масштабирующих качество процессов между отделами.',
    discount: 'Экономия 18% при оплате за год',
    cta: 'Выбрать Рост',
    ctaTo: '/login',
    isFeatured: true,
    incrementalFeatures: [
      'Все из тарифа Старт, плюс неограниченное число сотрудников',
      'Ролевая автоматизация согласований и подтверждений политик',
      'Дашборды эффективности менеджеров с экспортом'
    ]
  },
  {
    name: 'Масштаб',
    price: '$179',
    period: '/мес',
    subtitle: 'Для распределенных организаций со строгими требованиями контроля.',
    discount: 'Включена премиальная поддержка при внедрении',
    cta: 'Связаться с отделом продаж',
    ctaTo: '/landing',
    incrementalFeatures: [
      'Все из тарифа Рост, плюс расширенные журналы аудита соответствия',
      'Настраиваемые SSO и SCIM-провижининг',
      'Персональный success-менеджер с квартальными сессиями планирования'
    ]
  }
];

export function PricingPage(): JSX.Element {
  return (
    <div className="pricing-page">
      <section className="pricing-hero">
        <p className="pricing-kicker">Прозрачные SaaS-тарифы</p>
        <h1>Выберите тариф и масштабируйтесь без смены платформы</h1>
        <p>
          Три понятных варианта без скрытых доплат. Скидки при годовой оплате показаны сразу,
          чтобы согласование бюджета было предсказуемым.
        </p>
      </section>

      <section className="pricing-grid" aria-label="Тарифные планы">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`pricing-card${plan.isFeatured ? ' pricing-card-featured' : ''}`}
          >
            {plan.discount ? <p className="plan-benefit">{plan.discount}</p> : <div className="plan-benefit-empty" />}
            <p className="plan-price">
              {plan.price}
              <span>{plan.period}</span>
            </p>
            <h2>{plan.name}</h2>
            <p className="plan-subtitle">{plan.subtitle}</p>
            <Link className="plan-cta" to={plan.ctaTo}>
              {plan.cta}
            </Link>
            <div className="plan-divider" />
            <p className="plan-delta-title">Что добавляется в этом тарифе</p>
            <ul>
              {plan.incrementalFeatures.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
}
