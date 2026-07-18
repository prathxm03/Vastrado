/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'www.karagiri.com',
      },
      {
        protocol: 'https',
        hostname: 'medias.utsavfashion.com',
      },
      {
        protocol: 'https',
        hostname: 'mir-s3-cdn-cf.behance.net',
      },
      {
        protocol: 'https',
        hostname: '5.imimg.com',
      },
      {
        protocol: 'https',
        hostname: 'assets.myntassets.com',
      },
      {
        protocol: 'https',
        hostname: 'thakurbai.com',
      },
      {
        protocol: 'https',
        hostname: 'i0.wp.com',
      },
      {
        protocol: 'https',
        hostname: 'www.ekdhaga.in',
      },
      {
        protocol: 'https',
        hostname: 'weaverstory.com',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'pictures.kartmax.in',
      },
      {
        protocol: 'https',
        hostname: 'dollyjstudio.com',
      },
      {
        protocol: 'https',
        hostname: 'www.anantexports.in',
      },
      {
        protocol: 'https',
        hostname: 'seeaash.in',
      },
      {
        protocol: 'https',
        hostname: 'shrus.com',
      },
      {
        protocol: 'https',
        hostname: 'static3.azafashions.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.swadeshonline.com',
      },
      {
        protocol: 'https',
        hostname: 'www.prashantisarees.com',
      },
      {
        protocol: 'https',
        hostname: 'www.royalexport.in',
      },
      {
        protocol: 'https',
        hostname: 'www.sarahsandeep.com',
      },
      {
        protocol: 'https',
        hostname: 'aunotribeca.com',
      },
    ],
  },
}

export default nextConfig
