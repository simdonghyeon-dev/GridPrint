import { SITE_CONFIG } from '../config/site';

export default function BrandLogo() {
  return (
    <>
      <img
        src="/Image/neatkithub-logo-light.svg"
        alt={SITE_CONFIG.name}
        width={160}
        height={42}
        className="block h-auto w-40 dark:hidden"
      />
      <img
        src="/Image/neatkithub-logo-dark.svg"
        alt={SITE_CONFIG.name}
        width={160}
        height={42}
        className="hidden h-auto w-40 dark:block"
      />
    </>
  );
}
