/**
 * CYPHERGEAR local catalogue.
 * Single source of truth for the frontend-only store. Data mirrors the
 * original store catalogue (27 products, 6 groups, 15 categories, 20 brands).
 * Prices are in Moroccan dirham (MAD).
 */
export const seedGroups = [
  {
    "id": 1,
    "slug": "pc-components",
    "name": "PC Components",
    "blurb": "Graphics cards, processors, memory, power and cases.",
    "sortOrder": 1
  },
  {
    "id": 2,
    "slug": "gaming-peripherals",
    "name": "Gaming Peripherals",
    "blurb": "Keyboards and mice built for fast, precise play.",
    "sortOrder": 2
  },
  {
    "id": 3,
    "slug": "monitors",
    "name": "Monitors",
    "blurb": "High-refresh and high-resolution panels.",
    "sortOrder": 3
  },
  {
    "id": 4,
    "slug": "audio",
    "name": "Audio",
    "blurb": "Headsets tuned for play, calls and broadcast.",
    "sortOrder": 4
  },
  {
    "id": 5,
    "slug": "chairs-desks",
    "name": "Chairs & Desks",
    "blurb": "Ergonomic seating and workspaces that last.",
    "sortOrder": 5
  },
  {
    "id": 6,
    "slug": "streaming-creator",
    "name": "Streaming & Creator Gear",
    "blurb": "Cameras, microphones and lighting for your channel.",
    "sortOrder": 6
  }
]

export const seedCategories = [
  {
    "id": 1,
    "slug": "graphics-cards",
    "name": "Graphics cards",
    "groupId": 1,
    "sortOrder": 1
  },
  {
    "id": 2,
    "slug": "processors",
    "name": "Processors",
    "groupId": 1,
    "sortOrder": 2
  },
  {
    "id": 3,
    "slug": "motherboards",
    "name": "Motherboards",
    "groupId": 1,
    "sortOrder": 3
  },
  {
    "id": 4,
    "slug": "memory",
    "name": "Memory",
    "groupId": 1,
    "sortOrder": 4
  },
  {
    "id": 5,
    "slug": "storage",
    "name": "Storage",
    "groupId": 1,
    "sortOrder": 5
  },
  {
    "id": 6,
    "slug": "power-supplies",
    "name": "Power supplies",
    "groupId": 1,
    "sortOrder": 6
  },
  {
    "id": 7,
    "slug": "cases",
    "name": "Cases",
    "groupId": 1,
    "sortOrder": 7
  },
  {
    "id": 8,
    "slug": "cooling",
    "name": "Cooling",
    "groupId": 1,
    "sortOrder": 8
  },
  {
    "id": 9,
    "slug": "keyboards",
    "name": "Keyboards",
    "groupId": 2,
    "sortOrder": 1
  },
  {
    "id": 10,
    "slug": "mice",
    "name": "Mice",
    "groupId": 2,
    "sortOrder": 2
  },
  {
    "id": 11,
    "slug": "monitors",
    "name": "Monitors",
    "groupId": 3,
    "sortOrder": 1
  },
  {
    "id": 12,
    "slug": "audio",
    "name": "Audio",
    "groupId": 4,
    "sortOrder": 1
  },
  {
    "id": 13,
    "slug": "chairs",
    "name": "Chairs",
    "groupId": 5,
    "sortOrder": 1
  },
  {
    "id": 14,
    "slug": "desks",
    "name": "Desks",
    "groupId": 5,
    "sortOrder": 2
  },
  {
    "id": 15,
    "slug": "streaming",
    "name": "Streaming",
    "groupId": 6,
    "sortOrder": 1
  }
]

export const seedBrands = [
  {
    "id": 1,
    "slug": "cypher",
    "name": "Cypher"
  },
  {
    "id": 2,
    "slug": "lumen",
    "name": "Lumen"
  },
  {
    "id": 3,
    "slug": "forge",
    "name": "Forge"
  },
  {
    "id": 4,
    "slug": "pulse",
    "name": "Pulse"
  },
  {
    "id": 5,
    "slug": "fractal",
    "name": "Fractal"
  },
  {
    "id": 6,
    "slug": "nebula",
    "name": "Nebula"
  },
  {
    "id": 7,
    "slug": "bastion",
    "name": "Bastion"
  },
  {
    "id": 8,
    "slug": "atlas",
    "name": "Atlas"
  },
  {
    "id": 9,
    "slug": "amd",
    "name": "AMD"
  },
  {
    "id": 10,
    "slug": "intel",
    "name": "Intel"
  },
  {
    "id": 11,
    "slug": "asus",
    "name": "ASUS"
  },
  {
    "id": 12,
    "slug": "msi",
    "name": "MSI"
  },
  {
    "id": 13,
    "slug": "corsair",
    "name": "Corsair"
  },
  {
    "id": 14,
    "slug": "kingston",
    "name": "Kingston"
  },
  {
    "id": 15,
    "slug": "samsung",
    "name": "Samsung"
  },
  {
    "id": 16,
    "slug": "crucial",
    "name": "Crucial"
  },
  {
    "id": 17,
    "slug": "seasonic",
    "name": "Seasonic"
  },
  {
    "id": 18,
    "slug": "lian-li",
    "name": "Lian Li"
  },
  {
    "id": 19,
    "slug": "thermalright",
    "name": "Thermalright"
  },
  {
    "id": 20,
    "slug": "nzxt",
    "name": "NZXT"
  }
]

export const seedProducts = [
  {
    "id": 1,
    "slug": "nova-x1-keyboard",
    "name": "Nova X1 Mechanical Keyboard",
    "brandId": 1,
    "categoryId": 9,
    "price": 1299,
    "oldPrice": 1599,
    "rating": 4.8,
    "reviews": 214,
    "stock": 18,
    "badge": "Best seller",
    "featured": true,
    "available": true,
    "image": "/images/products/nova-x1-keyboard.jpg",
    "shortDescription": "Hot-swappable 75% board with gasket mounting and per-key RGB.",
    "description": "The Nova X1 packs a full 75% layout into a compact aluminium frame, with gasket mounting that softens every keypress. Hot-swap sockets let you change switches without soldering, and the 4000 mAh battery keeps wireless sessions going for days. Per-key RGB and a rotary volume knob round out a board built for long sessions at the desk.",
    "builderCategory": null,
    "specs": {
      "Layout": "75%",
      "Switches": "Hot-swappable linear",
      "Connection": "USB-C / 2.4 GHz / Bluetooth",
      "Battery": "4000 mAh"
    },
    "compat": {}
  },
  {
    "id": 2,
    "slug": "vector-pro-mouse",
    "name": "Vector Pro Wireless Mouse",
    "brandId": 1,
    "categoryId": 10,
    "price": 799,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 168,
    "stock": 32,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/vector-pro-mouse.jpg",
    "shortDescription": "Lightweight 58 g shell with a 26K optical sensor.",
    "description": "At 58 g the Vector Pro stays light without feeling hollow. The 26K optical sensor tracks cleanly at high polling rates, while low-friction feet and a flexible cable keep fast flicks predictable. A 70-hour battery and USB-C fast charge cover week-long use.",
    "builderCategory": null,
    "specs": {
      "Weight": "58 g",
      "Sensor": "26,000 DPI optical",
      "Connection": "2.4 GHz / USB-C",
      "Battery": "Up to 90 hours"
    },
    "compat": {}
  },
  {
    "id": 3,
    "slug": "apex-27-4k-monitor",
    "name": "Apex 27 4K Monitor",
    "brandId": 2,
    "categoryId": 11,
    "price": 4490,
    "oldPrice": 4990,
    "rating": 4.6,
    "reviews": 92,
    "stock": 7,
    "badge": "New",
    "featured": true,
    "available": true,
    "image": "/images/products/apex-27-4k-monitor.jpg",
    "shortDescription": "27-inch IPS panel with 144 Hz refresh and USB-C power delivery.",
    "description": "The Apex 27 pairs a sharp 4K IPS panel with a 144 Hz refresh rate, so text stays crisp and motion stays smooth. USB-C carries video and up to 90 W of power to a laptop over a single cable, and the stand adjusts for height, tilt and pivot.",
    "builderCategory": null,
    "specs": {
      "Panel": "27\" IPS",
      "Resolution": "3840 × 2160",
      "Refresh": "144 Hz",
      "Ports": "2× HDMI 2.1, DP 1.4, USB-C 90 W"
    },
    "compat": {}
  },
  {
    "id": 4,
    "slug": "echo-studio-headset",
    "name": "Echo Studio Headset",
    "brandId": 1,
    "categoryId": 12,
    "price": 1490,
    "oldPrice": null,
    "rating": 4.5,
    "reviews": 76,
    "stock": 12,
    "badge": null,
    "featured": true,
    "available": true,
    "image": "/images/products/echo-studio-headset.jpg",
    "shortDescription": "Closed-back wireless headset with a detachable broadcast mic.",
    "description": "The Echo Studio is tuned for both ranked matches and voice work. A closed-back design keeps outside noise out, the detachable cardioid mic keeps your voice clean, and the 60-hour battery means charging is a weekend job rather than a daily one.",
    "builderCategory": null,
    "specs": {
      "Drivers": "50 mm neodymium",
      "Connection": "2.4 GHz / Bluetooth 5.3",
      "Battery": "Up to 60 hours",
      "Mic": "Detachable cardioid"
    },
    "compat": {}
  },
  {
    "id": 5,
    "slug": "forge-rtx-4070-super",
    "name": "Forge RTX 4070 Super",
    "brandId": 3,
    "categoryId": 1,
    "price": 5990,
    "oldPrice": null,
    "rating": 4.8,
    "reviews": 141,
    "stock": 5,
    "badge": "Limited stock",
    "featured": true,
    "available": true,
    "image": "/images/products/forge-rtx-4070-super.jpg",
    "shortDescription": "12 GB triple-fan card tuned for 1440p high-refresh gaming.",
    "description": "The Forge RTX 4070 Super is built for 1440p play at high refresh rates. Three fans and a thick heatsink keep temperatures and noise in check, while 12 GB of GDDR6X memory leaves room for modern textures. Three DisplayPort outputs and one HDMI 2.1 port cover multi-monitor and TV setups.",
    "builderCategory": "gpu",
    "specs": {
      "Memory": "12 GB GDDR6X",
      "Power draw": "220 W",
      "Length": "305 mm",
      "Outputs": "3× DP 1.4, 1× HDMI 2.1"
    },
    "compat": {
      "tdp": 220,
      "length": 305
    }
  },
  {
    "id": 6,
    "slug": "pulse-850w-psu",
    "name": "Pulse 850W Gold PSU",
    "brandId": 4,
    "categoryId": 6,
    "price": 1190,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 63,
    "stock": 21,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/pulse-850w-psu.jpg",
    "shortDescription": "Fully modular 80+ Gold unit with a quiet 135 mm fan.",
    "description": "The Pulse 850W Gold delivers stable power with 80+ Gold efficiency and a fully modular cable set, so you only install the cables you need. A 135 mm fan stays quiet under load, and the unit is sized for current graphics cards with headroom for future upgrades.",
    "builderCategory": "psu",
    "specs": {
      "Wattage": "850 W",
      "Efficiency": "80+ Gold",
      "Modularity": "Fully modular",
      "Warranty": "10 years"
    },
    "compat": {
      "wattage": 850
    }
  },
  {
    "id": 7,
    "slug": "north-atx-case",
    "name": "North ATX Case",
    "brandId": 5,
    "categoryId": 7,
    "price": 1390,
    "oldPrice": null,
    "rating": 4.9,
    "reviews": 308,
    "stock": 9,
    "badge": "Editor pick",
    "featured": true,
    "available": true,
    "image": "/images/products/north-atx-case.jpg",
    "shortDescription": "Airflow-first ATX tower with a walnut front panel.",
    "description": "The North ATX combines a walnut front panel with serious airflow. Two 140 mm fans feed a mesh intake, and the interior fits full-size graphics cards, tall air coolers and up to six drives. Cable routing channels and a tempered-glass side panel keep the build clean.",
    "builderCategory": "case",
    "specs": {
      "Form factor": "ATX mid tower",
      "GPU clearance": "355 mm",
      "Cooler clearance": "170 mm",
      "Included fans": "2× 140 mm"
    },
    "compat": {
      "formFactors": [
        "ATX",
        "Micro-ATX",
        "Mini-ITX"
      ],
      "maxGpuLength": 355,
      "maxCoolerHeight": 170
    }
  },
  {
    "id": 8,
    "slug": "nebula-32-ddr5-kit",
    "name": "Nebula 32GB DDR5 Kit",
    "brandId": 6,
    "categoryId": 4,
    "price": 1090,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 119,
    "stock": 26,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/nebula-32-ddr5-kit.jpg",
    "shortDescription": "Dual-channel DDR5-6000 kit with low-profile heat spreaders.",
    "description": "A dual-channel 32 GB DDR5-6000 kit aimed at gaming and heavy multitasking. Low-profile heat spreaders clear large air coolers, and EXPO/XMP profiles bring the rated speed up in one step in the BIOS.",
    "builderCategory": "ram",
    "specs": {
      "Capacity": "32 GB (2× 16 GB)",
      "Speed": "DDR5-6000",
      "Latency": "CL30",
      "Height": "34 mm"
    },
    "compat": {
      "ramType": "DDR5"
    }
  },
  {
    "id": 9,
    "slug": "bastion-ergo-chair",
    "name": "Bastion Ergo Gaming Chair",
    "brandId": 7,
    "categoryId": 13,
    "price": 2490,
    "oldPrice": null,
    "rating": 4.4,
    "reviews": 58,
    "stock": 6,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/bastion-ergo-chair.jpg",
    "shortDescription": "Breathable mesh back with adjustable lumbar support and 4D arms.",
    "description": "The Bastion Ergo supports long work and play sessions with a breathable mesh back, adjustable lumbar support and 4D armrests. The seat slides and reclines independently, and the class-4 gas lift is rated for daily use.",
    "builderCategory": null,
    "specs": {
      "Upholstery": "Mesh back, fabric seat",
      "Recline": "90–135°",
      "Max load": "120 kg",
      "Warranty": "3 years"
    },
    "compat": {}
  },
  {
    "id": 10,
    "slug": "atlas-160-standing-desk",
    "name": "Atlas 160 Standing Desk",
    "brandId": 8,
    "categoryId": 14,
    "price": 3290,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 41,
    "stock": 4,
    "badge": "New",
    "featured": false,
    "available": true,
    "image": "/images/products/atlas-160-standing-desk.jpg",
    "shortDescription": "Electric sit-stand frame with a 160 cm oak-look desktop.",
    "description": "The Atlas 160 is an electric sit-stand desk with a 160 cm oak-look top and a quiet dual-motor frame. Four memory presets switch between sitting and standing heights, and the steel legs carry a full multi-monitor setup without wobble.",
    "builderCategory": null,
    "specs": {
      "Size": "160 × 80 cm",
      "Height": "72–120 cm",
      "Max load": "100 kg",
      "Motors": "Dual motor"
    },
    "compat": {}
  },
  {
    "id": 11,
    "slug": "streamcast-usb-mic",
    "name": "StreamCast USB Microphone",
    "brandId": 1,
    "categoryId": 15,
    "price": 899,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 87,
    "stock": 15,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/streamcast-usb-mic.jpg",
    "shortDescription": "Cardioid USB-C mic with a zero-latency headphone monitor.",
    "description": "The StreamCast is a cardioid USB-C microphone that works out of the box: plug it in, pick it in your app and record. A zero-latency headphone jack lets you monitor yourself, and the metal body keeps handling noise low during streams.",
    "builderCategory": null,
    "specs": {
      "Pattern": "Cardioid",
      "Connection": "USB-C",
      "Sample rate": "24-bit / 96 kHz",
      "Mount": "Desk stand + boom thread"
    },
    "compat": {}
  },
  {
    "id": 12,
    "slug": "visioncam-4k-webcam",
    "name": "VisionCam 4K Webcam",
    "brandId": 2,
    "categoryId": 15,
    "price": 1090,
    "oldPrice": null,
    "rating": 4.3,
    "reviews": 52,
    "stock": 11,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/visioncam-4k-webcam.jpg",
    "shortDescription": "4K webcam with autofocus, HDR and a built-in privacy shutter.",
    "description": "The VisionCam 4K records sharp 4K30 video with autofocus and HDR for uneven room light. A built-in privacy shutter covers the lens when the call ends, and the clip fits monitors and tripods.",
    "builderCategory": null,
    "specs": {
      "Resolution": "4K at 30 fps",
      "Focus": "Autofocus",
      "Field": "90° adjustable",
      "Mount": "Clip + tripod thread"
    },
    "compat": {}
  },
  {
    "id": 13,
    "slug": "halo-key-light",
    "name": "Halo Key Light",
    "brandId": 2,
    "categoryId": 15,
    "price": 649,
    "oldPrice": null,
    "rating": 4.5,
    "reviews": 64,
    "stock": 0,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/halo-key-light.jpg",
    "shortDescription": "Bi-colour LED panel with a soft diffuser and desk clamp.",
    "description": "A bi-colour LED panel with a soft diffuser that flatters faces without harsh shadows. The desk clamp saves space, and colour temperature and brightness adjust from warm to cool for streaming, calls or late-night work.",
    "builderCategory": null,
    "specs": {
      "Output": "1200 lux at 1 m",
      "Colour temp": "3200–6500 K",
      "Power": "USB-C, 12 W",
      "Mount": "Desk clamp included"
    },
    "compat": {}
  },
  {
    "id": 14,
    "slug": "cpu-ryzen-7-7800x3d",
    "name": "Ryzen 7 7800X3D",
    "brandId": 9,
    "categoryId": 2,
    "price": 4299,
    "oldPrice": null,
    "rating": 4.9,
    "reviews": 186,
    "stock": 4,
    "badge": "Gaming pick",
    "featured": true,
    "available": true,
    "image": "/images/products/cpu-ryzen-7-7800x3d.jpg",
    "shortDescription": "8-core gaming processor with 3D V-Cache on AM5.",
    "description": "A gaming-focused 8-core processor with stacked 3D V-Cache. It runs cool enough for compact builds and pairs with DDR5 AM5 motherboards.",
    "builderCategory": "cpu",
    "specs": {
      "Cores": "8C / 16T",
      "Socket": "AM5",
      "Power draw": "120 W"
    },
    "compat": {
      "socket": "AM5",
      "tdp": 120
    }
  },
  {
    "id": 15,
    "slug": "cpu-core-i5-14600k",
    "name": "Core i5-14600K",
    "brandId": 10,
    "categoryId": 2,
    "price": 3199,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 142,
    "stock": 6,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/cpu-core-i5-14600k.jpg",
    "shortDescription": "14-core mainstream processor for gaming and multitasking.",
    "description": "A 14-core processor with a high boost clock for gaming, streaming and everyday productivity. It uses the LGA1700 socket and DDR5 memory.",
    "builderCategory": "cpu",
    "specs": {
      "Cores": "14C / 20T",
      "Socket": "LGA1700",
      "Power draw": "181 W"
    },
    "compat": {
      "socket": "LGA1700",
      "tdp": 181
    }
  },
  {
    "id": 16,
    "slug": "mb-tuf-b650-plus",
    "name": "TUF B650-PLUS WIFI",
    "brandId": 11,
    "categoryId": 3,
    "price": 2199,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 74,
    "stock": 5,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/mb-tuf-b650-plus.jpg",
    "shortDescription": "Durable AM5 ATX motherboard with Wi-Fi and DDR5 support.",
    "description": "An AM5 ATX board with DDR5 memory support, Wi-Fi, PCIe 4.0 and a reinforced graphics-card slot. Built for stable everyday gaming systems.",
    "builderCategory": "motherboard",
    "specs": {
      "Socket": "AM5",
      "Memory": "DDR5",
      "Form factor": "ATX"
    },
    "compat": {
      "socket": "AM5",
      "ramType": "DDR5",
      "formFactor": "ATX"
    }
  },
  {
    "id": 17,
    "slug": "mb-pro-b760m-a",
    "name": "PRO B760M-A WIFI",
    "brandId": 12,
    "categoryId": 3,
    "price": 1599,
    "oldPrice": null,
    "rating": 4.4,
    "reviews": 61,
    "stock": 7,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/mb-pro-b760m-a.jpg",
    "shortDescription": "Compact LGA1700 Micro-ATX board with DDR5 and Wi-Fi.",
    "description": "A Micro-ATX LGA1700 board for smaller builds. It supports DDR5 memory, Wi-Fi and modern storage, with a layout that leaves room for a graphics card.",
    "builderCategory": "motherboard",
    "specs": {
      "Socket": "LGA1700",
      "Memory": "DDR5",
      "Form factor": "Micro-ATX"
    },
    "compat": {
      "socket": "LGA1700",
      "ramType": "DDR5",
      "formFactor": "Micro-ATX"
    }
  },
  {
    "id": 18,
    "slug": "gpu-radeon-7800-xt",
    "name": "Radeon RX 7800 XT",
    "brandId": 9,
    "categoryId": 1,
    "price": 5290,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 97,
    "stock": 3,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/gpu-radeon-7800-xt.jpg",
    "shortDescription": "16 GB graphics card for high-refresh 1440p gaming.",
    "description": "A 16 GB graphics card aimed at 1440p gaming with high frame rates. A long triple-fan cooler keeps it quiet, so check case clearance before ordering.",
    "builderCategory": "gpu",
    "specs": {
      "Memory": "16 GB GDDR6",
      "Power draw": "263 W",
      "Length": "320 mm"
    },
    "compat": {
      "tdp": 263,
      "length": 320
    }
  },
  {
    "id": 19,
    "slug": "ram-vengeance-32-ddr5",
    "name": "Vengeance 32GB DDR5-6000",
    "brandId": 13,
    "categoryId": 4,
    "price": 1190,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 203,
    "stock": 12,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/ram-vengeance-32-ddr5.jpg",
    "shortDescription": "Dual-channel DDR5-6000 kit for AM5 and LGA1700 builds.",
    "description": "A 32 GB DDR5-6000 dual-channel kit with a low-profile heat spreader. EXPO and XMP profiles make setup simple on supported boards.",
    "builderCategory": "ram",
    "specs": {
      "Capacity": "32 GB (2× 16 GB)",
      "Type": "DDR5",
      "Speed": "6000 MT/s"
    },
    "compat": {
      "ramType": "DDR5"
    }
  },
  {
    "id": 20,
    "slug": "ram-fury-32-ddr4",
    "name": "Fury 32GB DDR4-3600",
    "brandId": 14,
    "categoryId": 4,
    "price": 890,
    "oldPrice": null,
    "rating": 4.5,
    "reviews": 156,
    "stock": 10,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/ram-fury-32-ddr4.jpg",
    "shortDescription": "Dual-channel DDR4-3600 kit for older platforms.",
    "description": "A 32 GB DDR4-3600 kit for DDR4 motherboards. It is a practical upgrade for older gaming systems that cannot use DDR5.",
    "builderCategory": "ram",
    "specs": {
      "Capacity": "32 GB (2× 16 GB)",
      "Type": "DDR4",
      "Speed": "3600 MT/s"
    },
    "compat": {
      "ramType": "DDR4"
    }
  },
  {
    "id": 21,
    "slug": "ssd-990-pro-2tb",
    "name": "990 PRO 2TB NVMe",
    "brandId": 15,
    "categoryId": 5,
    "price": 1790,
    "oldPrice": null,
    "rating": 4.8,
    "reviews": 311,
    "stock": 8,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/ssd-990-pro-2tb.jpg",
    "shortDescription": "Fast PCIe 4.0 NVMe drive with 2 TB capacity.",
    "description": "A 2 TB PCIe 4.0 NVMe drive for fast game loads and large project files. Sequential reads reach 7450 MB/s on supported platforms.",
    "builderCategory": "storage",
    "specs": {
      "Capacity": "2 TB",
      "Interface": "PCIe 4.0 x4",
      "Read": "7450 MB/s"
    },
    "compat": {}
  },
  {
    "id": 22,
    "slug": "ssd-p3-1tb",
    "name": "P3 1TB NVMe",
    "brandId": 16,
    "categoryId": 5,
    "price": 690,
    "oldPrice": null,
    "rating": 4.4,
    "reviews": 188,
    "stock": 15,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/ssd-p3-1tb.jpg",
    "shortDescription": "Affordable 1 TB PCIe 3.0 NVMe storage.",
    "description": "A 1 TB PCIe 3.0 NVMe drive that keeps everyday systems responsive without stretching the budget.",
    "builderCategory": "storage",
    "specs": {
      "Capacity": "1 TB",
      "Interface": "PCIe 3.0 x4",
      "Read": "3500 MB/s"
    },
    "compat": {}
  },
  {
    "id": 23,
    "slug": "psu-rm850e",
    "name": "RM850e 850W Gold",
    "brandId": 13,
    "categoryId": 6,
    "price": 1290,
    "oldPrice": null,
    "rating": 4.7,
    "reviews": 132,
    "stock": 9,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/psu-rm850e.jpg",
    "shortDescription": "Fully modular 850 W Gold power supply.",
    "description": "An 850 W 80+ Gold fully modular unit with enough headroom for current graphics cards and quiet operation under load.",
    "builderCategory": "psu",
    "specs": {
      "Wattage": "850 W",
      "Efficiency": "80+ Gold",
      "Modularity": "Fully modular"
    },
    "compat": {
      "wattage": 850
    }
  },
  {
    "id": 24,
    "slug": "psu-focus-650",
    "name": "Focus 650W Gold",
    "brandId": 17,
    "categoryId": 6,
    "price": 990,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 84,
    "stock": 11,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/psu-focus-650.jpg",
    "shortDescription": "Semi-modular 650 W Gold unit for mid-range builds.",
    "description": "A 650 W 80+ Gold semi-modular power supply for mid-range systems. It suits efficient graphics cards but leaves less room for high-end upgrades.",
    "builderCategory": "psu",
    "specs": {
      "Wattage": "650 W",
      "Efficiency": "80+ Gold",
      "Modularity": "Semi-modular"
    },
    "compat": {
      "wattage": 650
    }
  },
  {
    "id": 25,
    "slug": "case-a3-matx",
    "name": "A3 Micro-ATX Case",
    "brandId": 18,
    "categoryId": 7,
    "price": 990,
    "oldPrice": null,
    "rating": 4.6,
    "reviews": 73,
    "stock": 6,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/case-a3-matx.jpg",
    "shortDescription": "Compact Micro-ATX case with mesh airflow.",
    "description": "A compact Micro-ATX case with a mesh front and a sensible interior layout. It fits shorter graphics cards and lower coolers, so check clearance.",
    "builderCategory": "case",
    "specs": {
      "Form factor": "Micro-ATX",
      "GPU clearance": "330 mm",
      "Cooler clearance": "155 mm"
    },
    "compat": {
      "formFactors": [
        "Micro-ATX",
        "Mini-ITX"
      ],
      "maxGpuLength": 330,
      "maxCoolerHeight": 155
    }
  },
  {
    "id": 26,
    "slug": "cooler-peerless-assassin",
    "name": "Peerless Assassin 120",
    "brandId": 19,
    "categoryId": 8,
    "price": 490,
    "oldPrice": null,
    "rating": 4.8,
    "reviews": 245,
    "stock": 14,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/cooler-peerless-assassin.jpg",
    "shortDescription": "Dual-tower air cooler with strong value and quiet fans.",
    "description": "A dual-tower air cooler with two fans and broad socket support. It handles mainstream gaming processors while staying affordable.",
    "builderCategory": "cooler",
    "specs": {
      "Type": "Dual-tower air",
      "Height": "155 mm",
      "Sockets": "AM5 / LGA1700"
    },
    "compat": {
      "sockets": [
        "AM5",
        "LGA1700"
      ],
      "height": 155
    }
  },
  {
    "id": 27,
    "slug": "cooler-kraken-240",
    "name": "Kraken 240 AIO",
    "brandId": 20,
    "categoryId": 8,
    "price": 1290,
    "oldPrice": null,
    "rating": 4.5,
    "reviews": 91,
    "stock": 7,
    "badge": null,
    "featured": false,
    "available": true,
    "image": "/images/products/cooler-kraken-240.jpg",
    "shortDescription": "240 mm liquid cooler with a low-profile pump block.",
    "description": "A 240 mm all-in-one liquid cooler for compact builds and higher-power processors. The low pump block leaves room in smaller cases.",
    "builderCategory": "cooler",
    "specs": {
      "Type": "240 mm liquid",
      "Height": "52 mm",
      "Sockets": "AM5 / LGA1700"
    },
    "compat": {
      "sockets": [
        "AM5",
        "LGA1700"
      ],
      "height": 52
    }
  }
]
