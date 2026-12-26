import Image, { type StaticImageData } from "next/image";
import carta from "./banner/carta.webp";
import grabado from "./banner/grabado.webp";
import linea from "./banner/linea.webp";

/**
 * La franja del costado de la home: una ilustración fija, en grabado.
 *
 * Hay tres y se elige a mano con LINEAS_BANNER en .env.local
 * (linea | grabado | carta); sin la variable, o con un valor desconocido, va
 * la línea. Se lee al renderizar en el servidor: el cambio aparece al
 * reiniciar `next dev` o en el próximo build.
 *
 * - linea: un solo trazo sale del libro como cinta y dibuja la rayuela, la cola
 *   de la ballena blanca, el molino y la selva, hasta enrollarse en el sol.
 * - grabado: del libro abierto sale el camino, entre Rayuela, Nantucket,
 *   La Mancha y la selva oscura, hasta el Olimpo bajo el sol.
 * - carta: un portulano; del muelle sale la estela y la nave sigue uno de los
 *   rumbos hasta el faro.
 */
const BANNERS = { linea, grabado, carta } satisfies Record<string, StaticImageData>;

type BannerName = keyof typeof BANNERS;

function isBannerName(value: string | undefined): value is BannerName {
  return value !== undefined && Object.hasOwn(BANNERS, value);
}

export function InspirationArt() {
  const name = process.env.LINEAS_BANNER;
  const banner = BANNERS[isBannerName(name) ? name : "linea"];

  return (
    // El ancho sigue la proporción de la ilustración (400 × 1640) para no recortarla en monitores altos.
    <div className="hidden max-w-[max(260px,24.4dvh)] flex-[0_0_18%] md:block" aria-hidden="true">
      {/* Del alto de la ventana y fija al scrollear: el libro y el destino se ven juntos aunque la página sea más larga. */}
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Anclada abajo: en pantallas bajas se recorta el cielo, nunca el punto de partida. */}
        <Image src={banner} alt="" fill loading="eager" sizes="(min-width: 768px) max(260px, 24.4dvh), 1px" className="object-cover object-bottom" />
      </div>
    </div>
  );
}
