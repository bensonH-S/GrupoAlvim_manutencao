import Image from 'next/image';

type LogoProps = {
  width?: number;
  height?: number;
  priority?: boolean;
};

export function Logo({ width = 180, height = 72, priority }: LogoProps) {
  return (
    <Image
      src="/logo-grupo-alvim.png"
      alt="Grupo Alvim"
      width={width}
      height={height}
      priority={priority}
      style={{ width: 'auto', height: 'auto', maxWidth: width, maxHeight: height }}
    />
  );
}
