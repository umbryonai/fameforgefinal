"use client";
import { useState, useEffect, useCallback, useRef } from "react";

// ══════════════════════════════════════════════════════════════════════════
// DATA
// ══════════════════════════════════════════════════════════════════════════
const CITIES = ["Caerleon","Bridgewatch","Fort Sterling","Lymhurst","Martlock","Thetford","Black Market"];

const ITEMS = [
  // Swords
  { id:"T4_SWORD",              name:"Broadsword",       tier:4, cat:"Swords"    },
  { id:"T5_SWORD",              name:"Broadsword",       tier:5, cat:"Swords"    },
  { id:"T6_SWORD",              name:"Broadsword",       tier:6, cat:"Swords"    },
  { id:"T7_SWORD",              name:"Broadsword",       tier:7, cat:"Swords"    },
  { id:"T4_2H_CLAYMORE",        name:"Claymore",         tier:4, cat:"Swords"    },
  { id:"T5_2H_CLAYMORE",        name:"Claymore",         tier:5, cat:"Swords"    },
  { id:"T6_2H_CLAYMORE",        name:"Claymore",         tier:6, cat:"Swords"    },
  { id:"T4_DUALSWORD",          name:"Dual Swords",      tier:4, cat:"Swords"    },
  { id:"T5_DUALSWORD",          name:"Dual Swords",      tier:5, cat:"Swords"    },
  // Axes
  { id:"T4_AXE",                name:"Battleaxe",        tier:4, cat:"Axes"      },
  { id:"T5_AXE",                name:"Battleaxe",        tier:5, cat:"Axes"      },
  { id:"T6_AXE",                name:"Battleaxe",        tier:6, cat:"Axes"      },
  { id:"T4_2H_AXE",             name:"Great Axe",        tier:4, cat:"Axes"      },
  { id:"T5_2H_AXE",             name:"Great Axe",        tier:5, cat:"Axes"      },
  // Daggers
  { id:"T4_DAGGER",             name:"Dagger",           tier:4, cat:"Daggers"   },
  { id:"T5_DAGGER",             name:"Dagger",           tier:5, cat:"Daggers"   },
  { id:"T6_DAGGER",             name:"Dagger",           tier:6, cat:"Daggers"   },
  { id:"T4_2H_DAGGERPAIR",      name:"Dagger Pair",      tier:4, cat:"Daggers"   },
  { id:"T5_2H_DAGGERPAIR",      name:"Dagger Pair",      tier:5, cat:"Daggers"   },
  { id:"T6_2H_DAGGERPAIR",      name:"Dagger Pair",      tier:6, cat:"Daggers"   },
  // Bows
  { id:"T4_2H_BOW",             name:"Bow",              tier:4, cat:"Bows"      },
  { id:"T5_2H_BOW",             name:"Bow",              tier:5, cat:"Bows"      },
  { id:"T6_2H_BOW",             name:"Bow",              tier:6, cat:"Bows"      },
  { id:"T4_2H_LONGBOW",         name:"Longbow",          tier:4, cat:"Bows"      },
  { id:"T5_2H_LONGBOW",         name:"Longbow",          tier:5, cat:"Bows"      },
  { id:"T6_2H_LONGBOW",         name:"Longbow",          tier:6, cat:"Bows"      },
  // Crossbows
  { id:"T4_2H_CROSSBOW",        name:"Crossbow",         tier:4, cat:"Crossbows" },
  { id:"T5_2H_CROSSBOW",        name:"Crossbow",         tier:5, cat:"Crossbows" },
  { id:"T4_CROSSBOW",           name:"Light Crossbow",   tier:4, cat:"Crossbows" },
  { id:"T5_CROSSBOW",           name:"Light Crossbow",   tier:5, cat:"Crossbows" },
  // Spears
  { id:"T4_SPEAR",              name:"Spear",            tier:4, cat:"Spears"    },
  { id:"T5_SPEAR",              name:"Spear",            tier:5, cat:"Spears"    },
  { id:"T6_SPEAR",              name:"Spear",            tier:6, cat:"Spears"    },
  { id:"T4_2H_SPEAR",           name:"Pike",             tier:4, cat:"Spears"    },
  { id:"T5_2H_SPEAR",           name:"Pike",             tier:5, cat:"Spears"    },
  // Maces
  { id:"T4_MACE",               name:"Mace",             tier:4, cat:"Maces"     },
  { id:"T5_MACE",               name:"Mace",             tier:5, cat:"Maces"     },
  { id:"T4_2H_MACE",            name:"Flail",            tier:4, cat:"Maces"     },
  { id:"T5_2H_MACE",            name:"Flail",            tier:5, cat:"Maces"     },
  // Hammers
  { id:"T4_HAMMER",             name:"Hammer",           tier:4, cat:"Hammers"   },
  { id:"T5_HAMMER",             name:"Hammer",           tier:5, cat:"Hammers"   },
  { id:"T4_2H_HAMMER",          name:"Great Hammer",     tier:4, cat:"Hammers"   },
  { id:"T5_2H_HAMMER",          name:"Great Hammer",     tier:5, cat:"Hammers"   },
  // Staves
  { id:"T4_MAIN_FIRESTAFF",     name:"Fire Staff",       tier:4, cat:"Staves"    },
  { id:"T5_MAIN_FIRESTAFF",     name:"Fire Staff",       tier:5, cat:"Staves"    },
  { id:"T6_MAIN_FIRESTAFF",     name:"Fire Staff",       tier:6, cat:"Staves"    },
  { id:"T4_MAIN_HOLYSTAFF",     name:"Holy Staff",       tier:4, cat:"Staves"    },
  { id:"T5_MAIN_HOLYSTAFF",     name:"Holy Staff",       tier:5, cat:"Staves"    },
  { id:"T6_MAIN_HOLYSTAFF",     name:"Holy Staff",       tier:6, cat:"Staves"    },
  { id:"T4_MAIN_NATURESTAFF",   name:"Nature Staff",     tier:4, cat:"Staves"    },
  { id:"T5_MAIN_NATURESTAFF",   name:"Nature Staff",     tier:5, cat:"Staves"    },
  { id:"T6_MAIN_NATURESTAFF",   name:"Nature Staff",     tier:6, cat:"Staves"    },
  { id:"T4_MAIN_CURSEDSTAFF",   name:"Cursed Staff",     tier:4, cat:"Staves"    },
  { id:"T5_MAIN_CURSEDSTAFF",   name:"Cursed Staff",     tier:5, cat:"Staves"    },
  { id:"T6_MAIN_CURSEDSTAFF",   name:"Cursed Staff",     tier:6, cat:"Staves"    },
  { id:"T4_MAIN_FROSTSTAFF",    name:"Frost Staff",      tier:4, cat:"Staves"    },
  { id:"T5_MAIN_FROSTSTAFF",    name:"Frost Staff",      tier:5, cat:"Staves"    },
  { id:"T4_MAIN_ARCANESTAFF",   name:"Arcane Staff",     tier:4, cat:"Staves"    },
  { id:"T5_MAIN_ARCANESTAFF",   name:"Arcane Staff",     tier:5, cat:"Staves"    },
  { id:"T4_2H_INFERNOSTAFF",    name:"Inferno Staff",    tier:4, cat:"Staves"    },
  { id:"T5_2H_INFERNOSTAFF",    name:"Inferno Staff",    tier:5, cat:"Staves"    },
  { id:"T4_2H_WILDSTAFF",       name:"Wild Staff",       tier:4, cat:"Staves"    },
  { id:"T5_2H_WILDSTAFF",       name:"Wild Staff",       tier:5, cat:"Staves"    },
  // Plate
  { id:"T4_HEAD_PLATE_SET1",    name:"Knight Helmet",    tier:4, cat:"Plate"     },
  { id:"T5_HEAD_PLATE_SET1",    name:"Knight Helmet",    tier:5, cat:"Plate"     },
  { id:"T6_HEAD_PLATE_SET1",    name:"Knight Helmet",    tier:6, cat:"Plate"     },
  { id:"T4_ARMOR_PLATE_SET1",   name:"Plate Armor",      tier:4, cat:"Plate"     },
  { id:"T5_ARMOR_PLATE_SET1",   name:"Plate Armor",      tier:5, cat:"Plate"     },
  { id:"T6_ARMOR_PLATE_SET1",   name:"Plate Armor",      tier:6, cat:"Plate"     },
  { id:"T4_SHOES_PLATE_SET1",   name:"Knight Boots",     tier:4, cat:"Plate"     },
  { id:"T5_SHOES_PLATE_SET1",   name:"Knight Boots",     tier:5, cat:"Plate"     },
  // Leather
  { id:"T4_HEAD_LEATHER_SET1",  name:"Hunter Hood",      tier:4, cat:"Leather"   },
  { id:"T5_HEAD_LEATHER_SET1",  name:"Hunter Hood",      tier:5, cat:"Leather"   },
  { id:"T4_ARMOR_LEATHER_SET1", name:"Mercenary Jacket", tier:4, cat:"Leather"   },
  { id:"T5_ARMOR_LEATHER_SET1", name:"Mercenary Jacket", tier:5, cat:"Leather"   },
  { id:"T4_SHOES_LEATHER_SET1", name:"Soldier Boots",    tier:4, cat:"Leather"   },
  { id:"T5_SHOES_LEATHER_SET1", name:"Soldier Boots",    tier:5, cat:"Leather"   },
  // Cloth
  { id:"T4_HEAD_CLOTH_SET1",    name:"Mage Cowl",        tier:4, cat:"Cloth"     },
  { id:"T5_HEAD_CLOTH_SET1",    name:"Mage Cowl",        tier:5, cat:"Cloth"     },
  { id:"T4_ARMOR_CLOTH_SET1",   name:"Mage Robe",        tier:4, cat:"Cloth"     },
  { id:"T5_ARMOR_CLOTH_SET1",   name:"Mage Robe",        tier:5, cat:"Cloth"     },
  { id:"T4_SHOES_CLOTH_SET1",   name:"Mage Sandals",     tier:4, cat:"Cloth"     },
  { id:"T5_SHOES_CLOTH_SET1",   name:"Mage Sandals",     tier:5, cat:"Cloth"     },
  // Offhand
  { id:"T4_OFF_SHIELD",         name:"Shield",           tier:4, cat:"Offhand"   },
  { id:"T5_OFF_SHIELD",         name:"Shield",           tier:5, cat:"Offhand"   },
  { id:"T6_OFF_SHIELD",         name:"Shield",           tier:6, cat:"Offhand"   },
  { id:"T4_OFF_TORCH",          name:"Torch",            tier:4, cat:"Offhand"   },
  { id:"T5_OFF_TORCH",          name:"Torch",            tier:5, cat:"Offhand"   },
  { id:"T4_OFF_HORN",           name:"Mistcaller",       tier:4, cat:"Offhand"   },
  { id:"T5_OFF_HORN",           name:"Mistcaller",       tier:5, cat:"Offhand"   },
  { id:"T4_OFF_BOOK",           name:"Tome of Spells",   tier:4, cat:"Offhand"   },
  { id:"T5_OFF_BOOK",           name:"Tome of Spells",   tier:5, cat:"Offhand"   },
  // Bags
  { id:"T3_BAG",                name:"Bag",              tier:3, cat:"Bags"      },
  { id:"T4_BAG",                name:"Bag",              tier:4, cat:"Bags"      },
  { id:"T5_BAG",                name:"Bag",              tier:5, cat:"Bags"      },
  { id:"T6_BAG",                name:"Bag",              tier:6, cat:"Bags"      },
  { id:"T7_BAG",                name:"Bag",              tier:7, cat:"Bags"      },
  { id:"T8_BAG",                name:"Bag",              tier:8, cat:"Bags"      },
  // Capes
  { id:"T4_CAPEITEM_FW_CAERLEON",   name:"Caerleon Cape",    tier:4, cat:"Capes" },
  { id:"T4_CAPEITEM_FW_MARTLOCK",   name:"Martlock Cape",    tier:4, cat:"Capes" },
  { id:"T4_CAPEITEM_FW_LYMHURST",   name:"Lymhurst Cape",    tier:4, cat:"Capes" },
  { id:"T4_CAPEITEM_FW_THETFORD",   name:"Thetford Cape",    tier:4, cat:"Capes" },
  { id:"T4_CAPEITEM_FW_BRIDGEWATCH",name:"Bridgewatch Cape", tier:4, cat:"Capes" },
  // Resources
  { id:"T3_PLANKS",             name:"Planks",           tier:3, cat:"Resources" },
  { id:"T4_PLANKS",             name:"Planks",           tier:4, cat:"Resources" },
  { id:"T5_PLANKS",             name:"Planks",           tier:5, cat:"Resources" },
  { id:"T6_PLANKS",             name:"Planks",           tier:6, cat:"Resources" },
  { id:"T7_PLANKS",             name:"Planks",           tier:7, cat:"Resources" },
  { id:"T4_METALBAR",           name:"Metal Bar",        tier:4, cat:"Resources" },
  { id:"T5_METALBAR",           name:"Metal Bar",        tier:5, cat:"Resources" },
  { id:"T6_METALBAR",           name:"Metal Bar",        tier:6, cat:"Resources" },
  { id:"T7_METALBAR",           name:"Metal Bar",        tier:7, cat:"Resources" },
  { id:"T4_CLOTH",              name:"Cloth",            tier:4, cat:"Resources" },
  { id:"T5_CLOTH",              name:"Cloth",            tier:5, cat:"Resources" },
  { id:"T6_CLOTH",              name:"Cloth",            tier:6, cat:"Resources" },
  { id:"T4_LEATHER",            name:"Leather",          tier:4, cat:"Resources" },
  { id:"T5_LEATHER",            name:"Leather",          tier:5, cat:"Resources" },
  { id:"T6_LEATHER",            name:"Leather",          tier:6, cat:"Resources" },
  { id:"T4_PLANKS",             name:"Wood Planks",      tier:4, cat:"Resources" },
  { id:"T4_ORE",                name:"Ore",              tier:4, cat:"Resources" },
  { id:"T5_ORE",                name:"Ore",              tier:5, cat:"Resources" },
  { id:"T4_FIBER",              name:"Fiber",            tier:4, cat:"Resources" },
  { id:"T5_FIBER",              name:"Fiber",            tier:5, cat:"Resources" },
  { id:"T4_HIDE",               name:"Hide",             tier:4, cat:"Resources" },
  { id:"T5_HIDE",               name:"Hide",             tier:5, cat:"Resources" },
  { id:"T4_WOOD",               name:"Wood Log",         tier:4, cat:"Resources" },
  { id:"T5_WOOD",               name:"Wood Log",         tier:5, cat:"Resources" },
  // Food & Potions
  { id:"CONSUMABLE_SANDWHICH_T4", name:"Bread",          tier:4, cat:"Food"      },
  { id:"CONSUMABLE_SANDWHICH_T5", name:"Beef Sandwich",  tier:5, cat:"Food"      },
  { id:"CONSUMABLE_SANDWHICH_T6", name:"Goose Pie",      tier:6, cat:"Food"      },
  { id:"T4_POTION_HEAL",          name:"Healing Potion", tier:4, cat:"Food"      },
  { id:"T5_POTION_HEAL",          name:"Healing Potion", tier:5, cat:"Food"      },
  { id:"T4_POTION_ENERGY",        name:"Energy Potion",  tier:4, cat:"Food"      },
  { id:"T5_POTION_ENERGY",        name:"Energy Potion",  tier:5, cat:"Food"      },
];

const BUILDS = [
  { tier:"META", name:"ZvZ Healer",    role:"Healer",  content:"ZvZ",      rating:9.4, color:"#10b981",
    desc:"El healer más sólido para ZvZ. Alta curación AOE y soporte en línea.",
    gear:[{s:"Arma",id:"T5_MAIN_HOLYSTAFF",n:"Holy Staff T5"},{s:"Casco",id:"T5_HEAD_CLOTH_SET1",n:"Mage Cowl T5"},{s:"Pecho",id:"T5_ARMOR_CLOTH_SET1",n:"Mage Robe T5"},{s:"Botas",id:"T5_SHOES_CLOTH_SET1",n:"Mage Sandals T5"},{s:"Offhand",id:"T5_OFF_BOOK",n:"Tome T5"},{s:"Capa",id:"T4_CAPEITEM_FW_LYMHURST",n:"Lymhurst Cape"}]},
  { tier:"S",    name:"Ganker 1vX",    role:"DPS",     content:"Ganking",  rating:9.1, color:"#f97316",
    desc:"Máxima movilidad y burst para ganking en roads y zonas negras.",
    gear:[{s:"Arma",id:"T5_2H_DAGGERPAIR",n:"Dagger Pair T5"},{s:"Casco",id:"T5_HEAD_LEATHER_SET1",n:"Hunter Hood T5"},{s:"Pecho",id:"T5_ARMOR_LEATHER_SET1",n:"Mercenary Jacket T5"},{s:"Botas",id:"T5_SHOES_LEATHER_SET1",n:"Soldier Boots T5"},{s:"Offhand",id:"T5_OFF_HORN",n:"Mistcaller T5"},{s:"Capa",id:"T4_CAPEITEM_FW_BRIDGEWATCH",n:"Bridgewatch Cape"}]},
  { tier:"S",    name:"Tank ZvZ",      role:"Tank",    content:"ZvZ",      rating:8.8, color:"#3b82f6",
    desc:"Tank de primera línea para ZvZ. Alta resistencia y control de masas.",
    gear:[{s:"Arma",id:"T5_2H_HAMMER",n:"Great Hammer T5"},{s:"Casco",id:"T5_HEAD_PLATE_SET1",n:"Knight Helmet T5"},{s:"Pecho",id:"T5_ARMOR_PLATE_SET1",n:"Plate Armor T5"},{s:"Botas",id:"T5_SHOES_PLATE_SET1",n:"Knight Boots T5"},{s:"Offhand",id:"T5_OFF_SHIELD",n:"Shield T5"},{s:"Capa",id:"T4_CAPEITEM_FW_CAERLEON",n:"Caerleon Cape"}]},
  { tier:"A",    name:"Mage HCE",      role:"Mage",    content:"HCE/PvE",  rating:8.3, color:"#8b5cf6",
    desc:"Optimizado para HCE y dungeons. Máxima fama por hora.",
    gear:[{s:"Arma",id:"T5_MAIN_NATURESTAFF",n:"Nature Staff T5"},{s:"Casco",id:"T5_HEAD_CLOTH_SET1",n:"Mage Cowl T5"},{s:"Pecho",id:"T5_ARMOR_CLOTH_SET1",n:"Mage Robe T5"},{s:"Botas",id:"T5_SHOES_CLOTH_SET1",n:"Mage Sandals T5"},{s:"Offhand",id:"T5_OFF_HORN",n:"Mistcaller T5"},{s:"Capa",id:"T4_CAPEITEM_FW_MARTLOCK",n:"Martlock Cape"}]},
  { tier:"A",    name:"Frost Solo",    role:"Mage",    content:"Solo PvP", rating:8.1, color:"#60a5fa",
    desc:"Control total en 1v1. Congelamiento y burst para eliminar rivales.",
    gear:[{s:"Arma",id:"T5_MAIN_FROSTSTAFF",n:"Frost Staff T5"},{s:"Casco",id:"T5_HEAD_CLOTH_SET1",n:"Mage Cowl T5"},{s:"Pecho",id:"T5_ARMOR_CLOTH_SET1",n:"Mage Robe T5"},{s:"Botas",id:"T5_SHOES_CLOTH_SET1",n:"Mage Sandals T5"},{s:"Offhand",id:"T5_OFF_BOOK",n:"Tome T5"},{s:"Capa",id:"T4_CAPEITEM_FW_THETFORD",n:"Thetford Cape"}]},
  { tier:"B",    name:"Gatherer Safe", role:"Gatherer",content:"Gathering",rating:7.5, color:"#c9a84c",
    desc:"Build económica para recolección segura. Buena huida y defensa.",
    gear:[{s:"Arma",id:"T4_2H_BOW",n:"Bow T4"},{s:"Casco",id:"T4_HEAD_LEATHER_SET1",n:"Hunter Hood T4"},{s:"Pecho",id:"T4_ARMOR_LEATHER_SET1",n:"Mercenary Jacket T4"},{s:"Botas",id:"T4_SHOES_LEATHER_SET1",n:"Soldier Boots T4"},{s:"Offhand",id:"T4_OFF_TORCH",n:"Torch T4"},{s:"Capa",id:"T4_CAPEITEM_FW_THETFORD",n:"Thetford Cape"}]},
];

const TIER_C = { 3:"#6b7280",4:"#3b82f6",5:"#22c55e",6:"#f59e0b",7:"#f97316",8:"#ef4444" };
const TIER_N = { 3:"Journeyman",4:"Adept",5:"Expert",6:"Master",7:"Grandmaster",8:"Elder" };
const TIER_BUILD = { META:"#f59e0b",S:"#8b5cf6",A:"#3b82f6",B:"#c9a84c" };
const BG_IDS = ["T5_SWORD","T5_2H_DAGGERPAIR","T5_MAIN_HOLYSTAFF","T5_HEAD_PLATE_SET1","T5_ARMOR_PLATE_SET1","T5_MAIN_CURSEDSTAFF","T5_OFF_SHIELD","T5_2H_BOW","T5_MAIN_NATURESTAFF","T5_2H_HAMMER"];

function fmt(n){ if(!n||n===0)return "—"; if(n>=1e9)return (n/1e9).toFixed(2)+"B"; if(n>=1e6)return (n/1e6).toFixed(2)+"M"; if(n>=1e3)return (n/1e3).toFixed(1)+"K"; return n.toLocaleString(); }
function fmtS(n){ return n&&n>0?fmt(n)+" 🪙":"—"; }

// ══════════════════════════════════════════════════════════════════════════
// ITEM IMAGE — dual CDN with emoji fallback
// ══════════════════════════════════════════════════════════════════════════
function ItemImg({ id, size=40, style={} }) {
  const [src, setSrc]     = useState(`https://render.albiononline.com/v1/item/${id}.png`);
  const [failed, setFailed] = useState(false);
  const tries = useRef(0);

  useEffect(() => { setSrc(`https://render.albiononline.com/v1/item/${id}.png`); setFailed(false); tries.current=0; }, [id]);

  function onError() {
    tries.current++;
    if (tries.current === 1) setSrc(`https://gameinfo.albiononline.com/api/gameinfo/items/${id}/icon`);
    else setFailed(true);
  }

  const tc = TIER_C[parseInt(id.charAt(1))] || "#c9a84c";
  const emoji = id.includes("SWORD")||id.includes("AXE")||id.includes("SPEAR")?"⚔️":id.includes("STAFF")?"🔮":id.includes("BOW")||id.includes("CROSSBOW")?"🏹":id.includes("DAGGER")?"🗡️":id.includes("HEAD")?"🪖":id.includes("ARMOR")||id.includes("JACKET")||id.includes("ROBE")?"🥋":id.includes("SHOES")||id.includes("BOOTS")?"👟":id.includes("SHIELD")?"🛡️":id.includes("BAG")?"🎒":id.includes("PLANKS")||id.includes("METALBAR")||id.includes("CLOTH")||id.includes("LEATHER")?"📦":id.includes("POTION")?"🧪":id.includes("SANDWHICH")?"🍖":"⚙️";

  if (failed) return (
    <div style={{ width:size,height:size,borderRadius:8,background:`${tc}18`,border:`1px solid ${tc}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:Math.round(size*.38),flexShrink:0,...style }}>{emoji}</div>
  );
  return <img src={src} alt={id} width={size} height={size} onError={onError} style={{ borderRadius:8,objectFit:"contain",imageRendering:"pixelated",flexShrink:0,background:`${tc}10`,...style }}/>;
}

// ══════════════════════════════════════════════════════════════════════════
// FALLING WEAPONS BACKGROUND
// ══════════════════════════════════════════════════════════════════════════
function FallingWeapons() {
  const [items, setItems] = useState([]);
  const ctr = useRef(0);
  useEffect(() => {
    function spawn() {
      const id = BG_IDS[ctr.current % BG_IDS.length]; ctr.current++;
      setItems(p => [...p.slice(-12), { key:Date.now()+Math.random(), id, left:5+Math.random()*90, dur:7+Math.random()*8, size:32+Math.random()*28, rot:-45+Math.random()*90, rotEnd:-180+Math.random()*360, op:0.05+Math.random()*0.09 }]);
    }
    for(let i=0;i<3;i++) setTimeout(spawn,i*1200);
    const t = setInterval(spawn,2500);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ position:"fixed",inset:0,pointerEvents:"none",zIndex:1,overflow:"hidden" }}>
      {items.map(it => (
        <div key={it.key} style={{ position:"absolute",left:`${it.left}%`,top:"-80px",opacity:it.opacity,animation:`itemFall ${it.dur}s linear forwards`,transform:`rotate(${it.rot}deg)` }}>
          <img src={`https://render.albiononline.com/v1/item/${it.id}.png`} width={it.size} height={it.size} alt="" style={{ imageRendering:"pixelated",objectFit:"contain",filter:"sepia(20%) brightness(0.7)",opacity:it.op }} onError={e=>e.target.style.display="none"}/>
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MARKET SECTION
// ══════════════════════════════════════════════════════════════════════════
function MarketSection() {
  const [selItem,   setSelItem]   = useState(ITEMS.find(i=>i.id==="T5_SWORD"));
  const [selCities, setSelCities] = useState(["Caerleon","Bridgewatch","Fort Sterling","Lymhurst"]);
  const [prices,    setPrices]    = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [lastUpd,   setLastUpd]   = useState(null);
  const [error,     setError]     = useState(null);
  const [cat,       setCat]       = useState("All");
  const [tierF,     setTierF]     = useState("All");
  const [search,    setSearch]    = useState("");
  const abort = useRef(null);
  const CATS  = ["All",...new Set(ITEMS.map(i=>i.cat))];
  const TIERS = ["All","3","4","5","6","7","8"];

  const fetchPrices = useCallback(async(item,cities) => {
    if(!cities.length) return;
    if(abort.current) abort.current.abort();
    abort.current = new AbortController();
    setLoading(true); setError(null);
    try {
      const res  = await fetch(`https://west.albion-online-data.com/api/v2/stats/prices/${item.id}?locations=${encodeURIComponent(cities.join(","))}&qualities=1`,{signal:abort.current.signal});
      if(!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const v = data.filter(p=>p.sell_price_min>0||p.buy_price_max>0);
      setPrices(v); setLastUpd(new Date());
      if(!v.length) setError("Sin datos para este ítem. Prueba con otras ciudades.");
    } catch(e) {
      if(e.name==="AbortError") return;
      setError("Error de conexión. Mostrando datos de ejemplo.");
      setPrices(cities.map(city=>({city,sell_price_min:Math.floor(10000+Math.random()*90000),buy_price_max:Math.floor(8000+Math.random()*80000),sell_price_min_date:new Date(Date.now()-Math.random()*3600000).toISOString()})));
    }
    setLoading(false);
  },[]);

  useEffect(() => { fetchPrices(selItem,selCities); },[selItem,selCities,fetchPrices]);

  const filtered = [...new Map(ITEMS.filter(i=>(cat==="All"||i.cat===cat)&&(tierF==="All"||i.tier===parseInt(tierF))&&(i.name.toLowerCase().includes(search.toLowerCase())||i.id.toLowerCase().includes(search.toLowerCase()))).map(i=>[i.id,i])).values()];
  const valid    = prices.filter(p=>p.sell_price_min>0||p.buy_price_max>0);
  const minSell  = valid.reduce((a,b)=>!b.sell_price_min?a:(!a||b.sell_price_min<a.sell_price_min?b:a),null);
  const maxBuy   = valid.reduce((a,b)=>!b.buy_price_max?a:(!a||b.buy_price_max>a.buy_price_max?b:a),null);
  const spread   = minSell&&maxBuy&&minSell.sell_price_min&&maxBuy.buy_price_max?minSell.sell_price_min-maxBuy.buy_price_max:null;
  const margin   = spread&&minSell?.sell_price_min?((spread/minSell.sell_price_min)*100).toFixed(1):null;

  const card = (s) => ({ background:"rgba(12,8,4,.92)",border:`1px solid rgba(201,168,76,.18)`,borderRadius:12,padding:14 });

  return (
    <section id="mercado" style={{padding:"70px 0",background:"linear-gradient(180deg,#0e0a06,#110d07 50%,#0e0a06)",position:"relative",zIndex:2}}>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 24px"}}>
        <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.35),transparent)",marginBottom:44}}/>
        <div style={{marginBottom:28}}>
          <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"monospace",marginBottom:8}}>💰 HERRAMIENTA PRINCIPAL</div>
          <h2 style={{fontSize:"clamp(24px,4vw,38px)",color:"#c9a84c",fontWeight:700,marginBottom:6}}>Mercado en Vivo</h2>
          <p style={{fontSize:13,color:"rgba(255,255,255,.38)",lineHeight:1.6,maxWidth:500,fontFamily:"monospace"}}>API oficial Albion Online Data Project · {ITEMS.length} ítems · {CITIES.length} ciudades</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"290px 1fr",gap:14,alignItems:"start"}}>
          {/* LEFT */}
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {/* Preview */}
            <div style={{background:"rgba(12,8,4,.95)",border:`2px solid ${TIER_C[selItem.tier]}50`,borderRadius:14,padding:14,display:"flex",alignItems:"center",gap:12,boxShadow:`0 0 20px ${TIER_C[selItem.tier]}15`}}>
              <ItemImg id={selItem.id} size={64} style={{border:`1px solid ${TIER_C[selItem.tier]}50`,padding:3}}/>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"white",fontFamily:"'Cinzel',serif",lineHeight:1.3}}>{TIER_N[selItem.tier]}'s {selItem.name}</div>
                <div style={{display:"flex",gap:5,marginTop:5,alignItems:"center"}}>
                  <span style={{fontSize:8,padding:"1px 5px",borderRadius:4,background:`${TIER_C[selItem.tier]}22`,border:`1px solid ${TIER_C[selItem.tier]}55`,color:TIER_C[selItem.tier],fontFamily:"monospace",fontWeight:700}}>T{selItem.tier}</span>
                  <span style={{fontSize:9,color:"rgba(255,255,255,.25)",fontFamily:"monospace",letterSpacing:1}}>{selItem.cat.toUpperCase()}</span>
                </div>
              </div>
            </div>
            {/* Search & filter */}
            <div style={{...card(),}}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Buscar ítem..."
                style={{width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.1)",borderRadius:8,padding:"7px 10px",color:"#e8dcc8",fontSize:11,outline:"none",fontFamily:"inherit",boxSizing:"border-box",marginBottom:8}}/>
              <div style={{fontSize:8,color:"rgba(201,168,76,.4)",fontFamily:"monospace",letterSpacing:2,marginBottom:5}}>CATEGORÍA</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:10}}>
                {CATS.map(c=><button key={c} onClick={()=>setCat(c)} style={{padding:"2px 7px",borderRadius:20,cursor:"pointer",fontSize:8,fontFamily:"monospace",letterSpacing:.5,background:cat===c?"rgba(201,168,76,.22)":"rgba(255,255,255,.04)",border:`1px solid ${cat===c?"rgba(201,168,76,.45)":"rgba(255,255,255,.08)"}`,color:cat===c?"#c9a84c":"rgba(255,255,255,.3)",transition:"all .15s"}}>{c}</button>)}
              </div>
              <div style={{fontSize:8,color:"rgba(201,168,76,.4)",fontFamily:"monospace",letterSpacing:2,marginBottom:5}}>TIER</div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:10}}>
                {TIERS.map(t=><button key={t} onClick={()=>setTierF(t)} style={{padding:"2px 7px",borderRadius:20,cursor:"pointer",fontSize:8,fontFamily:"monospace",fontWeight:700,background:tierF===t?`${TIER_C[parseInt(t)]||"rgba(201,168,76,.2)"}28`:"rgba(255,255,255,.04)",border:`1px solid ${tierF===t?(TIER_C[parseInt(t)]||"rgba(201,168,76,.45)"):"rgba(255,255,255,.08)"}`,color:tierF===t?(TIER_C[parseInt(t)]||"#c9a84c"):"rgba(255,255,255,.3)",transition:"all .15s"}}>{t==="All"?"All":"T"+t}</button>)}
              </div>
              <div style={{fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"monospace",marginBottom:6,letterSpacing:1}}>{filtered.length} ÍTEMS</div>
              <div style={{display:"flex",flexDirection:"column",gap:2,maxHeight:300,overflowY:"auto"}}>
                {filtered.slice(0,60).map(item=>{
                  const sel=selItem.id===item.id; const tc=TIER_C[item.tier]||"#c9a84c";
                  return <button key={item.id} onClick={()=>setSelItem(item)} style={{padding:"5px 7px",borderRadius:7,cursor:"pointer",textAlign:"left",background:sel?`${tc}16`:"rgba(255,255,255,.025)",border:`1px solid ${sel?tc+"45":"rgba(255,255,255,.05)"}`,color:sel?tc:"rgba(255,255,255,.55)",fontSize:10,fontFamily:"inherit",transition:"all .12s",display:"flex",alignItems:"center",gap:7}}>
                    <ItemImg id={item.id} size={26} style={{flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:sel?600:400}}>{TIER_N[item.tier]?.slice(0,3)}'s {item.name}</div>
                      <div style={{display:"flex",gap:4,marginTop:1}}>
                        <span style={{fontSize:7,padding:"0px 4px",borderRadius:3,background:`${tc}20`,border:`1px solid ${tc}40`,color:tc,fontFamily:"monospace"}}>T{item.tier}</span>
                        <span style={{fontSize:7,color:"rgba(255,255,255,.18)",fontFamily:"monospace"}}>{item.cat}</span>
                      </div>
                    </div>
                  </button>;
                })}
                {filtered.length>60&&<div style={{textAlign:"center",padding:6,fontSize:9,color:"rgba(255,255,255,.2)",fontFamily:"monospace"}}>+{filtered.length-60} más — usa el buscador</div>}
              </div>
            </div>
            {/* Cities */}
            <div style={{...card()}}>
              <div style={{fontSize:8,color:"rgba(201,168,76,.4)",fontFamily:"monospace",letterSpacing:2,marginBottom:8}}>CIUDADES</div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>
                {CITIES.map(city=>{const on=selCities.includes(city);const cp=prices.find(p=>p.city===city);return(
                  <button key={city} onClick={()=>setSelCities(p=>p.includes(city)?p.filter(c=>c!==city):[...p,city])} style={{padding:"7px 9px",borderRadius:7,cursor:"pointer",textAlign:"left",background:on?"rgba(201,168,76,.1)":"rgba(255,255,255,.025)",border:`1px solid ${on?"rgba(201,168,76,.33)":"rgba(255,255,255,.07)"}`,color:on?"#c9a84c":"rgba(255,255,255,.35)",fontSize:11,fontFamily:"inherit",transition:"all .15s",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:5,height:5,borderRadius:"50%",background:on?"#c9a84c":"rgba(255,255,255,.12)",transition:"all .15s"}}/>
                      {city}
                    </div>
                    {on&&cp&&cp.sell_price_min>0&&<span style={{fontSize:9,fontFamily:"monospace",color:"#22c55e"}}>{fmt(cp.sell_price_min)}</span>}
                  </button>
                );})}
              </div>
              <button onClick={()=>fetchPrices(selItem,selCities)} style={{width:"100%",marginTop:8,padding:"8px",borderRadius:7,cursor:"pointer",background:"rgba(201,168,76,.16)",border:"1px solid rgba(201,168,76,.36)",color:"#c9a84c",fontSize:9,fontFamily:"monospace",letterSpacing:2,transition:"all .18s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(201,168,76,.26)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(201,168,76,.16)"}>
                {loading?"⏳ CARGANDO...":"↻ ACTUALIZAR"}
              </button>
            </div>
          </div>
          {/* RIGHT */}
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {(minSell||maxBuy)&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {[{l:"Mejor Venta",v:fmtS(minSell?.sell_price_min),sub:minSell?.city||"—",c:"#22c55e",icon:"📈"},{l:"Mejor Compra",v:fmtS(maxBuy?.buy_price_max),sub:maxBuy?.city||"—",c:"#f97316",icon:"📉"},{l:"Margen Flip",v:spread>0?`${margin}%`:"Sin margen",sub:spread>0?"¡Oportunidad!":"—",c:spread>0?"#c9a84c":"rgba(255,255,255,.2)",icon:"💡"}].map(s=>(
                <div key={s.l} style={{background:"rgba(12,8,4,.92)",border:`1px solid ${s.c}25`,borderRadius:11,padding:"12px",textAlign:"center"}}>
                  <div style={{fontSize:18,marginBottom:4}}>{s.icon}</div>
                  <div style={{fontSize:15,fontWeight:700,color:s.c,fontFamily:"monospace"}}>{s.v}</div>
                  <div style={{fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",marginTop:2}}>{s.sub}</div>
                  <div style={{fontSize:7,color:"rgba(255,255,255,.18)",letterSpacing:1,marginTop:2,fontFamily:"monospace"}}>{s.l.toUpperCase()}</div>
                </div>
              ))}
            </div>}
            {/* Table */}
            <div style={{background:"rgba(12,8,4,.95)",border:"1px solid rgba(201,168,76,.18)",borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"11px 16px",borderBottom:"1px solid rgba(201,168,76,.1)",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
                <div style={{display:"flex",alignItems:"center",gap:9}}>
                  <ItemImg id={selItem.id} size={30}/>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif"}}>{TIER_N[selItem.tier]}'s {selItem.name}</div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"monospace",marginTop:1}}>{selItem.id}</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:5}}>
                  {loading?<div style={{width:5,height:5,borderRadius:"50%",background:"#f97316",boxShadow:"0 0 5px #f97316",animation:"pulse 1s infinite"}}/>:<div style={{width:5,height:5,borderRadius:"50%",background:"#22c55e",boxShadow:"0 0 5px #22c55e"}}/>}
                  <span style={{fontSize:9,color:"rgba(255,255,255,.25)",fontFamily:"monospace"}}>{loading?"ACTUALIZANDO...":lastUpd?lastUpd.toLocaleTimeString():"—"}</span>
                </div>
              </div>
              {error&&<div style={{padding:"7px 16px",fontSize:10,color:"#f97316",fontFamily:"monospace",background:"rgba(249,115,22,.06)",borderBottom:"1px solid rgba(249,115,22,.1)"}}>{error}</div>}
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",minWidth:500}}>
                  <thead>
                    <tr style={{borderBottom:"1px solid rgba(255,255,255,.07)"}}>
                      {["Ciudad","Ítem","Precio Venta","Precio Compra","Diferencia","Actualizado",""].map(h=><th key={h} style={{padding:"9px 12px",textAlign:"left",fontSize:8,color:"rgba(201,168,76,.4)",letterSpacing:2,fontFamily:"monospace",whiteSpace:"nowrap"}}>{h.toUpperCase()}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {loading&&!valid.length?<tr><td colSpan={7} style={{padding:36,textAlign:"center",color:"rgba(201,168,76,.45)",fontFamily:"monospace",fontSize:11,letterSpacing:2}}>⏳ CARGANDO PRECIOS...</td></tr>
                    :!valid.length?<tr><td colSpan={7} style={{padding:36,textAlign:"center",color:"rgba(255,255,255,.2)",fontFamily:"monospace",fontSize:11}}>Sin datos — selecciona más ciudades o elige otro ítem</td></tr>
                    :valid.map((p,i)=>{
                      const diff=(p.sell_price_min||0)-(p.buy_price_max||0);
                      const bSell=p.city===minSell?.city&&p.sell_price_min>0;
                      const bBuy=p.city===maxBuy?.city&&p.buy_price_max>0;
                      const isFlip=diff>0&&p.sell_price_min&&(diff/p.sell_price_min)>0.03;
                      const ago=p.sell_price_min_date?(() => {const d=Date.now()-new Date(p.sell_price_min_date).getTime();const h=Math.floor(d/3600000);const m=Math.floor((d%3600000)/60000);return h>0?`${h}h ${m}m`:`${m}m`;})():"—";
                      return <tr key={i} style={{borderBottom:"1px solid rgba(255,255,255,.03)",transition:"background .12s",cursor:"default"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(201,168,76,.04)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <td style={{padding:"10px 12px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:5}}>
                            <span style={{fontSize:12,color:"#e8dcc8",fontWeight:600}}>{p.city}</span>
                            {bSell&&<span style={{fontSize:7,padding:"1px 4px",borderRadius:3,background:"rgba(34,197,94,.15)",color:"#22c55e",fontFamily:"monospace"}}>BEST</span>}
                            {bBuy&&<span style={{fontSize:7,padding:"1px 4px",borderRadius:3,background:"rgba(249,115,22,.15)",color:"#f97316",fontFamily:"monospace"}}>BUY</span>}
                          </div>
                        </td>
                        <td style={{padding:"10px 12px"}}><ItemImg id={selItem.id} size={30}/></td>
                        <td style={{padding:"10px 12px",color:"#22c55e",fontFamily:"monospace",fontSize:12,fontWeight:600}}>{fmtS(p.sell_price_min)}</td>
                        <td style={{padding:"10px 12px",color:"#f97316",fontFamily:"monospace",fontSize:12}}>{fmtS(p.buy_price_max)}</td>
                        <td style={{padding:"10px 12px",fontFamily:"monospace",fontSize:12,color:diff>0?"#c9a84c":"rgba(255,255,255,.2)"}}>{diff>0?fmtS(diff):"—"}</td>
                        <td style={{padding:"10px 12px",color:"rgba(255,255,255,.2)",fontFamily:"monospace",fontSize:10}}>hace {ago}</td>
                        <td style={{padding:"10px 12px"}}>{isFlip&&<span style={{fontSize:8,padding:"2px 6px",borderRadius:20,background:"rgba(34,197,94,.15)",border:"1px solid rgba(34,197,94,.28)",color:"#22c55e",fontFamily:"monospace",whiteSpace:"nowrap"}}>✓ FLIP {margin}%</span>}</td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{padding:"8px 16px",borderTop:"1px solid rgba(255,255,255,.04)",display:"flex",justifyContent:"space-between"}}>
                <span style={{fontSize:8,color:"rgba(255,255,255,.12)",fontFamily:"monospace"}}>Fuente: Albion Online Data Project API</span>
                <span style={{fontSize:8,color:"rgba(255,255,255,.12)",fontFamily:"monospace"}}>{valid.length} ciudades con datos</span>
              </div>
            </div>
            {/* Bar chart */}
            {valid.length>0&&<div style={{background:"rgba(12,8,4,.85)",border:"1px solid rgba(201,168,76,.12)",borderRadius:12,padding:14}}>
              <div style={{fontSize:8,color:"rgba(201,168,76,.4)",fontFamily:"monospace",letterSpacing:2,marginBottom:10}}>COMPARATIVA POR CIUDAD</div>
              {[...valid].sort((a,b)=>(b.sell_price_min||0)-(a.sell_price_min||0)).map((p,i)=>{
                const maxP=Math.max(...valid.map(x=>x.sell_price_min||0));
                const pct=maxP>0?((p.sell_price_min||0)/maxP)*100:0;
                return <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                  <span style={{fontSize:10,color:"rgba(255,255,255,.45)",width:100,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.city}</span>
                  <div style={{flex:1,height:5,borderRadius:3,background:"rgba(255,255,255,.06)",overflow:"hidden"}}>
                    <div style={{height:"100%",borderRadius:3,width:`${pct}%`,background:"linear-gradient(90deg,rgba(201,168,76,.4),rgba(201,168,76,.9))",transition:"width .5s ease"}}/>
                  </div>
                  <span style={{fontSize:10,color:"#22c55e",fontFamily:"monospace",width:80,textAlign:"right",flexShrink:0}}>{fmtS(p.sell_price_min)}</span>
                </div>;
              })}
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// BUILDS SECTION
// ══════════════════════════════════════════════════════════════════════════
function BuildsSection() {
  const [filter, setFilter]   = useState("All");
  const [sel,    setSel]      = useState(null);
  const roles = ["All","Healer","DPS","Tank","Mage","Gatherer"];
  const shown = BUILDS.filter(b=>filter==="All"||b.role===filter);
  return (
    <section id="builds" style={{padding:"70px 0",background:"#0a0704",position:"relative",zIndex:2}}>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 24px"}}>
        <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.3),transparent)",marginBottom:44}}/>
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
          <div>
            <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"monospace",marginBottom:8}}>🛡️ META ACTUAL</div>
            <h2 style={{fontSize:"clamp(22px,4vw,36px)",color:"#c9a84c",fontWeight:700}}>Builds META</h2>
          </div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {roles.map(r=><button key={r} onClick={()=>setFilter(r)} style={{padding:"4px 11px",borderRadius:20,cursor:"pointer",fontSize:9,fontFamily:"monospace",letterSpacing:1,background:filter===r?"rgba(201,168,76,.2)":"rgba(255,255,255,.04)",border:`1px solid ${filter===r?"rgba(201,168,76,.45)":"rgba(255,255,255,.08)"}`,color:filter===r?"#c9a84c":"rgba(255,255,255,.35)",transition:"all .15s"}}>{r}</button>)}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:12}}>
          {shown.map(b=>{
            const isSel=sel?.name===b.name;
            return <div key={b.name} onClick={()=>setSel(isSel?null:b)} style={{background:"rgba(12,8,4,.92)",border:`1px solid ${isSel?b.color+"60":"rgba(201,168,76,.14)"}`,borderRadius:16,padding:18,cursor:"pointer",position:"relative",overflow:"hidden",transition:"all .22s",boxShadow:isSel?`0 0 28px ${b.color}18`:"none"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=b.color+"45";e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=isSel?b.color+"60":"rgba(201,168,76,.14)";e.currentTarget.style.transform="translateY(0)";}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${b.color}70,transparent)`}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{position:"relative"}}>
                    <ItemImg id={b.gear[0].id} size={52} style={{background:`${b.color}10`,border:`1px solid ${b.color}40`,padding:3}}/>
                    <div style={{position:"absolute",bottom:-3,right:-3,fontSize:8,padding:"1px 4px",borderRadius:3,background:`${TIER_BUILD[b.tier]}ee`,color:"#000",fontFamily:"monospace",fontWeight:700}}>{b.tier}</div>
                  </div>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:"white",fontFamily:"'Cinzel',serif"}}>{b.name}</div>
                    <div style={{fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:1,marginTop:2}}>{b.role} · {b.content}</div>
                    <div style={{display:"flex",alignItems:"center",gap:5,marginTop:5}}>
                      <span style={{fontSize:12,color:"#c9a84c",fontWeight:700}}>{b.rating}</span>
                      <div style={{height:3,borderRadius:2,background:"rgba(255,255,255,.08)",width:55,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:2,width:`${b.rating/10*100}%`,background:`linear-gradient(90deg,${b.color}80,${b.color})`,boxShadow:`0 0 4px ${b.color}60`}}/>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p style={{fontSize:11,color:"rgba(255,255,255,.42)",lineHeight:1.65,marginBottom:10}}>{b.desc}</p>
              {/* Gear icons */}
              <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}}>
                {b.gear.map(g=><div key={g.s} title={`${g.s}: ${g.n}`} style={{cursor:"help"}}><ItemImg id={g.id} size={32} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",padding:2}}/></div>)}
              </div>
              {/* Expanded */}
              {isSel&&<div style={{marginTop:8,paddingTop:10,borderTop:"1px solid rgba(255,255,255,.06)"}}>
                <div style={{fontSize:8,color:"rgba(201,168,76,.45)",fontFamily:"monospace",letterSpacing:2,marginBottom:8}}>EQUIPAMIENTO COMPLETO</div>
                {b.gear.map(g=><div key={g.s} style={{display:"flex",gap:8,alignItems:"center",marginBottom:6}}>
                  <ItemImg id={g.id} size={30} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",padding:2,flexShrink:0}}/>
                  <div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,.25)",fontFamily:"monospace",letterSpacing:1}}>{g.s.toUpperCase()}</div>
                    <div style={{fontSize:11,color:"rgba(255,255,255,.72)"}}>{g.n}</div>
                  </div>
                </div>)}
              </div>}
              <div style={{fontSize:8,color:"rgba(201,168,76,.35)",fontFamily:"monospace",letterSpacing:1,textAlign:"center",marginTop:4}}>
                {isSel?"▲ CERRAR":"▼ VER EQUIPO COMPLETO"}
              </div>
            </div>;
          })}
        </div>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════
const NAV = [{label:"Mercado",id:"mercado"},{label:"Builds",id:"builds"},{label:"Precios",id:"precios"},{label:"Tracker",id:"tracker"},{label:"Soporte",id:"soporte"}];
const gotoDashboard = () => { window.location.href = "/dashboard"; };
const STATS = [
  {icon:"💰",value:"130+",label:"Ítems Trackeados",glow:"#f97316",id:"mercado"},
  {icon:"🏆",value:"2,400+",label:"Jugadores",glow:"#c9a84c",id:"top"},
  {icon:"⚔️",value:"3.8M+",label:"Kills Tracked",glow:"#a855f7",id:"top"},
  {icon:"🛡️",value:"6",label:"Builds META",glow:"#10b981",id:"builds"},
  {icon:"🌐",value:"7",label:"Ciudades",glow:"#38bdf8",id:"mercado"},
];

export default function App() {
  const [scrolled,   setScrolled]   = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  useEffect(() => { const fn=()=>setScrolled(window.scrollY>50); window.addEventListener("scroll",fn); return()=>window.removeEventListener("scroll",fn); },[]);
  const go = (id) => { document.getElementById(id)?.scrollIntoView({behavior:"smooth"}); setMobileMenu(false); };

  return (
    <div style={{minHeight:"100vh",background:"#0e0a06",color:"#e8dcc8",overflowX:"hidden",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:wght@400;600&family=JetBrains+Mono:wght@300;400&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{font-family:'Crimson Text',Georgia,serif}
        h1,h2,h3{font-family:'Cinzel',Georgia,serif}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes glow{0%,100%{box-shadow:0 0 22px rgba(201,168,76,.35)}50%{box-shadow:0 0 46px rgba(201,168,76,.7)}}
        @keyframes itemFall{0%{transform:translateY(-80px) rotate(0deg);opacity:0}5%{opacity:1}95%{opacity:.7}100%{transform:translateY(110vh) rotate(540deg);opacity:0}}
        .a1{animation:fadeUp .6s ease-out .05s both}.a2{animation:fadeUp .6s ease-out .18s both}.a3{animation:fadeUp .6s ease-out .3s both}.a4{animation:fadeUp .6s ease-out .42s both}.a5{animation:fadeUp .6s ease-out .54s both}
        .btn-gold{transition:all .22s}.btn-gold:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(201,168,76,.55)!important}
        .btn-ghost:hover{background:rgba(255,255,255,.12)!important;border-color:rgba(255,255,255,.3)!important}
        .nav-lnk:hover{color:#c9a84c!important}
        ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:rgba(201,168,76,.3);border-radius:2px}
        @media(max-width:768px){.desktop-only{display:none!important}.stats-row{overflow-x:auto!important;flex-wrap:nowrap!important;padding-left:20px!important}.market-grid{grid-template-columns:1fr!important}}
        @media(min-width:769px){.mobile-only{display:none!important}.stats-row{flex-wrap:wrap!important;justify-content:center!important}}
      `}</style>

      <FallingWeapons/>

      {/* NAV */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:200,background:scrolled?"rgba(14,10,6,.97)":"rgba(14,10,6,.75)",backdropFilter:"blur(18px)",WebkitBackdropFilter:"blur(18px)",borderBottom:`1px solid ${scrolled?"rgba(201,168,76,.2)":"transparent"}`,padding:"0 32px",height:60,display:"flex",alignItems:"center",justifyContent:"space-between",transition:"all .3s"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>
          <div style={{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,rgba(139,92,246,.5),rgba(100,55,0,.7))",border:"1px solid rgba(201,168,76,.45)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:"0 0 14px rgba(139,92,246,.22)"}}>⚔️</div>
          <span style={{fontSize:18,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif",letterSpacing:".5px"}}>FameForge</span>
        </div>
        <div className="desktop-only" style={{display:"flex",gap:2,alignItems:"center"}}>
          {NAV.map(n=><button key={n.id} className="nav-lnk" onClick={()=>go(n.id)} style={{background:"none",border:"none",color:"rgba(255,255,255,.5)",fontSize:13,cursor:"pointer",fontFamily:"'Crimson Text',serif",padding:"6px 14px",transition:"color .2s"}}>{n.label}</button>)}
          <div style={{width:1,height:18,background:"rgba(255,255,255,.12)",margin:"0 8px"}}/>
          <button onClick={gotoDashboard} style={{padding:"7px 16px",borderRadius:8,fontSize:12,fontWeight:600,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.18)",color:"rgba(255,255,255,.75)",cursor:"pointer",fontFamily:"'Cinzel',serif",transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.14)";e.currentTarget.style.borderColor="rgba(255,255,255,.35)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.07)";e.currentTarget.style.borderColor="rgba(255,255,255,.18)";}}>Mi Dashboard</button>
          <button className="btn-gold" onClick={()=>go("tracker")} style={{padding:"7px 18px",borderRadius:8,fontSize:13,fontWeight:600,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",cursor:"pointer",fontFamily:"'Cinzel',serif",boxShadow:"0 3px 14px rgba(201,168,76,.3)"}}>Descargar</button>
        </div>
        <button className="mobile-only" onClick={()=>setMobileMenu(m=>!m)} style={{background:"none",border:"none",color:"#c9a84c",fontSize:22,cursor:"pointer",padding:4}}>{mobileMenu?"✕":"☰"}</button>
      </nav>

      {mobileMenu&&<div className="mobile-only" style={{position:"fixed",top:60,left:0,right:0,zIndex:190,background:"rgba(14,10,6,.98)",backdropFilter:"blur(18px)",borderBottom:"1px solid rgba(201,168,76,.18)",padding:"16px 24px",display:"flex",flexDirection:"column",gap:2}}>
        {NAV.map(n=><button key={n.id} onClick={()=>go(n.id)} style={{padding:"11px 0",background:"none",border:"none",borderBottom:"1px solid rgba(255,255,255,.05)",color:"rgba(255,255,255,.65)",fontSize:15,cursor:"pointer",fontFamily:"'Crimson Text',serif",textAlign:"left"}}>{n.label}</button>)}
        <button className="btn-gold" onClick={()=>go("tracker")} style={{marginTop:10,padding:"11px",borderRadius:8,fontSize:14,fontWeight:600,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",cursor:"pointer",fontFamily:"'Cinzel',serif"}}>Descargar Tracker</button>
      </div>}

      {/* HERO */}
      <section style={{position:"relative",minHeight:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",paddingTop:60,zIndex:2}}>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#1c0e30 0%,#301810 28%,#1a0f06 58%,#0e0a06 100%)"}}/>
        <div style={{position:"absolute",top:0,right:0,width:"70%",height:"65%",background:"radial-gradient(ellipse at 85% 15%,rgba(139,92,246,.28) 0%,transparent 58%)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",top:"10%",left:0,width:"60%",height:"55%",background:"radial-gradient(ellipse at 20% 40%,rgba(201,168,76,.07) 0%,transparent 60%)",pointerEvents:"none"}}/>
        <svg style={{position:"absolute",bottom:0,left:0,right:0,width:"100%",height:"48%",opacity:.45}} viewBox="0 0 1400 420" preserveAspectRatio="xMidYMax slice">
          <path d="M0,420 L0,300 L60,300 L60,265 L78,265 L78,245 L98,245 L98,226 L118,226 L118,245 L138,245 L138,265 L158,265 L158,300 L230,300 L230,235 L248,235 L248,210 L268,188 L290,165 L310,142 L332,120 L352,142 L372,165 L392,188 L410,210 L410,235 L428,235 L428,300 L500,300 L500,260 L518,260 L518,238 L538,218 L558,196 L578,174 L598,152 L618,130 L638,108 L658,86 L678,65 L698,86 L718,108 L738,130 L758,152 L778,174 L798,196 L818,218 L838,238 L838,260 L856,260 L856,300 L920,300 L920,255 L938,255 L938,232 L958,210 L978,188 L998,210 L1018,232 L1018,255 L1036,255 L1036,300 L1100,300 L1100,270 L1118,270 L1118,255 L1138,255 L1138,242 L1158,242 L1158,255 L1178,255 L1178,270 L1198,270 L1198,300 L1260,300 L1260,285 L1278,285 L1278,272 L1298,272 L1298,285 L1320,285 L1320,300 L1400,300 L1400,420Z" fill="#150a1a"/>
          <rect x="675" y="73" width="12" height="17" rx="6" fill="rgba(139,92,246,.8)"/>
          <rect x="328" y="128" width="10" height="14" rx="5" fill="rgba(201,168,76,.55)"/>
          <rect x="978" y="198" width="9" height="13" rx="4.5" fill="rgba(139,92,246,.5)"/>
        </svg>
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:220,background:"linear-gradient(0deg,rgba(14,10,6,1) 0%,rgba(14,10,6,.6) 55%,transparent 100%)",pointerEvents:"none"}}/>
        <div style={{position:"relative",zIndex:5,flex:1,maxWidth:1100,margin:"0 auto",width:"100%",padding:"60px 24px 0",display:"flex",flexDirection:"column",justifyContent:"center"}}>
          <div className="a1" style={{fontSize:9,letterSpacing:5,color:"rgba(139,92,246,.9)",fontFamily:"'JetBrains Mono',monospace",marginBottom:18}}>⚡ POWERED BY UMBRYON ARTIFICIAL INTELLIGENCE</div>
          <h1 className="a2" style={{fontSize:"clamp(34px,6vw,68px)",fontWeight:700,lineHeight:1.06,letterSpacing:"-1.5px",marginBottom:18,textShadow:"0 2px 40px rgba(201,168,76,.4)"}}>
            <span style={{color:"#c9a84c"}}>Optimiza tu farmeo</span><br/><span style={{color:"white"}}>en Albion como un pro</span>
          </h1>
          <p className="a3" style={{fontSize:18,color:"rgba(255,255,255,.6)",lineHeight:1.7,marginBottom:36,maxWidth:560,fontFamily:"'Crimson Text',serif"}}>Precios de mercado en vivo con imágenes reales, tracker de fama, builds META con equipamiento visual y estadísticas de guild.</p>
          <div className="a4" style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            <button className="btn-gold" onClick={()=>go("tracker")} style={{padding:"14px 34px",borderRadius:8,fontSize:15,fontWeight:700,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.88)",color:"#0e0a06",cursor:"pointer",fontFamily:"'Cinzel',serif",boxShadow:"0 4px 24px rgba(201,168,76,.42)"}}>Descargar Tracker Gratis</button>
            <button className="btn-ghost" onClick={()=>go("mercado")} style={{padding:"14px 26px",borderRadius:8,fontSize:15,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.18)",color:"rgba(255,255,255,.75)",cursor:"pointer",fontFamily:"'Crimson Text',serif",backdropFilter:"blur(10px)",transition:"all .2s"}}>Ver Mercado →</button>
          </div>
        </div>
        <div className="a5 stats-row" style={{position:"relative",zIndex:5,padding:"0 20px 36px",display:"flex",gap:10,maxWidth:1100,margin:"0 auto",width:"100%"}}>
          {STATS.map((s,i)=>(
            <div key={i} onClick={()=>go(s.id)} style={{flexShrink:0,background:"rgba(14,10,5,.88)",border:"1px solid rgba(201,168,76,.24)",borderRadius:13,padding:"12px 18px",textAlign:"center",backdropFilter:"blur(14px)",boxShadow:`0 4px 20px rgba(0,0,0,.5),0 0 16px ${s.glow}14`,minWidth:100,cursor:"pointer",position:"relative",overflow:"hidden",transition:"all .22s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.borderColor="rgba(201,168,76,.55)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.borderColor="rgba(201,168,76,.24)";}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${s.glow}80,transparent)`}}/>
              <div style={{fontSize:20,marginBottom:5}}>{s.icon}</div>
              <div style={{fontSize:18,fontWeight:700,color:"#c9a84c",lineHeight:1,fontFamily:"'Cinzel',serif"}}>{s.value}</div>
              <div style={{fontSize:8,color:"rgba(255,255,255,.4)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,marginTop:5}}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </section>

      {/* VIDEO */}
      <section style={{padding:"60px 0",background:"#0a0704",position:"relative",zIndex:2}}>
        <div style={{maxWidth:1100,margin:"0 auto",padding:"0 24px",textAlign:"center"}}>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.3),transparent)",marginBottom:40}}/>
          <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"'JetBrains Mono',monospace",marginBottom:10}}>🎮 ALBION ONLINE</div>
          <h2 style={{fontSize:"clamp(20px,4vw,34px)",color:"#c9a84c",fontWeight:700,marginBottom:22}}>El Mundo es Tuyo</h2>
          <div style={{position:"relative",paddingBottom:"50%",height:0,borderRadius:16,overflow:"hidden",border:"1px solid rgba(201,168,76,.2)",boxShadow:"0 16px 60px rgba(0,0,0,.7)",maxWidth:900,margin:"0 auto"}}>
            <iframe src="https://www.youtube.com/embed/bqUmFKvL7zU?autoplay=0&mute=1&rel=0&modestbranding=1" title="Albion Online" style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none"}} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>
          </div>
        </div>
      </section>

      <MarketSection/>
      <BuildsSection/>

      {/* TRACKER */}
      <section id="tracker" style={{padding:"70px 0",background:"linear-gradient(180deg,#0e0a06,#110d07)",position:"relative",zIndex:2}}>
        <div style={{maxWidth:900,margin:"0 auto",padding:"0 24px"}}>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.3),transparent)",marginBottom:44}}/>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>🖥️ EXTENSIÓN</div>
            <h2 style={{fontSize:"clamp(22px,4vw,36px)",color:"#c9a84c",fontWeight:700,marginBottom:8}}>Tracker de Escritorio</h2>
            <p style={{fontSize:14,color:"rgba(255,255,255,.4)",lineHeight:1.65,maxWidth:480,margin:"0 auto",fontFamily:"'Crimson Text',serif"}}>Lee tus logs de Albion automáticamente. Fama, plata y kills en tiempo real sin interrumpir tu juego.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div style={{background:"rgba(12,8,4,.9)",border:"1px solid rgba(201,168,76,.18)",borderRadius:14,padding:22}}>
              <div style={{fontSize:9,color:"rgba(201,168,76,.5)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,marginBottom:12}}>INSTALACIÓN</div>
              <div style={{background:"rgba(0,0,0,.5)",borderRadius:10,padding:"14px 16px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,lineHeight:2,border:"1px solid rgba(255,255,255,.06)",marginBottom:14}}>
                <div style={{color:"rgba(139,92,246,.8)"}}><span style={{color:"rgba(255,255,255,.2)",marginRight:8}}>#</span>Instalar</div>
                <div style={{color:"rgba(201,168,76,.85)"}}>pip install requests colorama</div>
                <div style={{color:"rgba(139,92,246,.8)",marginTop:6}}><span style={{color:"rgba(255,255,255,.2)",marginRight:8}}>#</span>Ejecutar</div>
                <div style={{color:"rgba(201,168,76,.85)"}}>python albionforge.py --user TuNick</div>
                <div style={{color:"rgba(139,92,246,.8)",marginTop:6}}><span style={{color:"rgba(255,255,255,.2)",marginRight:8}}>#</span>Ver historial</div>
                <div style={{color:"rgba(201,168,76,.85)"}}>python albionforge.py --history</div>
              </div>
              <p style={{fontSize:11,color:"rgba(255,255,255,.3)",lineHeight:1.7,fontFamily:"'Crimson Text',serif"}}>Compatible con <strong style={{color:"rgba(255,255,255,.5)"}}>Windows, macOS y Linux</strong>. Detecta automáticamente la carpeta de logs de Albion.</p>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[{icon:"⚡",title:"Fama en tiempo real",desc:"Ve tu fama ganada y proyección por hora sin salir del juego."},{icon:"🪙",title:"Plata por sesión",desc:"Calcula exactamente cuánta plata ganaste en cada sesión."},{icon:"⚔️",title:"Contador de kills",desc:"Monstruos matados y eficiencia por zona de farmeo."},{icon:"💾",title:"Historial guardado",desc:"Cada sesión se guarda para comparar tu progreso."}].map(f=>(
                <div key={f.title} style={{background:"rgba(12,8,4,.85)",border:"1px solid rgba(201,168,60,.12)",borderRadius:10,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-start"}}>
                  <span style={{fontSize:18,flexShrink:0}}>{f.icon}</span>
                  <div>
                    <div style={{fontSize:12,fontWeight:600,color:"#c9a84c",marginBottom:3,fontFamily:"'Cinzel',serif"}}>{f.title}</div>
                    <div style={{fontSize:11,color:"rgba(255,255,255,.35)",lineHeight:1.5,fontFamily:"'Crimson Text',serif"}}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{textAlign:"center",marginTop:28}}>
            <button className="btn-gold" style={{padding:"14px 40px",borderRadius:8,fontSize:15,fontWeight:700,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.85)",color:"#0e0a06",cursor:"pointer",fontFamily:"'Cinzel',serif",boxShadow:"0 4px 24px rgba(201,168,76,.4)",animation:"glow 3s ease-in-out infinite"}}>📥 Descargar albionforge.py</button>
            <p style={{marginTop:10,fontSize:11,color:"rgba(255,255,255,.2)",fontFamily:"'JetBrains Mono',monospace"}}>Python 3.8+ · Gratis y open source</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"70px 24px 80px",textAlign:"center",background:"linear-gradient(180deg,#0a0704,#130e07)",position:"relative",zIndex:2}}>
        <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.3),transparent)",marginBottom:48}}/>
        <h2 style={{fontSize:"clamp(24px,5vw,44px)",color:"#c9a84c",marginBottom:14,fontWeight:700,textShadow:"0 0 28px rgba(201,168,76,.35)",lineHeight:1.15}}>Comienza a dominar<br/>Albion hoy</h2>
        <p style={{fontSize:16,color:"rgba(255,255,255,.4)",marginBottom:32,lineHeight:1.7,fontFamily:"'Crimson Text',serif",maxWidth:460,margin:"0 auto 32px"}}>Más de 2,400 jugadores ya usan FameForge para optimizar su farmeo y dominar el mercado.</p>
        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
          <button className="btn-gold" onClick={()=>go("tracker")} style={{padding:"15px 40px",borderRadius:8,fontSize:16,fontWeight:700,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.88)",color:"#0e0a06",cursor:"pointer",fontFamily:"'Cinzel',serif",boxShadow:"0 4px 28px rgba(201,168,76,.45)",animation:"glow 3s ease-in-out infinite"}}>Descargar Gratis</button>
          <button className="btn-ghost" onClick={()=>go("mercado")} style={{padding:"15px 30px",borderRadius:8,fontSize:15,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.18)",color:"rgba(255,255,255,.75)",cursor:"pointer",fontFamily:"'Crimson Text',serif",backdropFilter:"blur(10px)",transition:"all .2s"}}>Ver Mercado →</button>
        </div>
      </section>

      {/* ══ PRICING ══ */}
      <section id="precios" style={{padding:"70px 0",background:"linear-gradient(180deg,#0a0704,#0e0a06)",position:"relative",zIndex:2}}>
        <div style={{maxWidth:900,margin:"0 auto",padding:"0 24px"}}>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.35),transparent)",marginBottom:48}}/>
          <div style={{textAlign:"center",marginBottom:44}}>
            <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"'JetBrains Mono',monospace",marginBottom:10}}>💎 PLANES</div>
            <h2 style={{fontSize:"clamp(24px,4vw,40px)",color:"#c9a84c",fontWeight:700,marginBottom:10}}>Elige tu plan</h2>
            <p style={{fontSize:14,color:"rgba(255,255,255,.38)",fontFamily:"'Crimson Text',serif"}}>Empieza gratis. Sube a Pro cuando lo necesites.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,maxWidth:700,margin:"0 auto"}}>

            {/* FREE */}
            <div style={{background:"rgba(12,8,4,.9)",border:"1px solid rgba(255,255,255,.1)",borderRadius:18,padding:28,position:"relative",overflow:"hidden"}}>
              <div style={{fontSize:9,letterSpacing:3,color:"rgba(255,255,255,.3)",fontFamily:"monospace",marginBottom:12}}>PLAN GRATIS</div>
              <div style={{fontSize:36,fontWeight:700,color:"white",fontFamily:"'Cinzel',serif",marginBottom:4}}>$0<span style={{fontSize:14,color:"rgba(255,255,255,.3)",fontWeight:400}}>/mes</span></div>
              <p style={{fontSize:12,color:"rgba(255,255,255,.35)",marginBottom:20,lineHeight:1.6,fontFamily:"'Crimson Text',serif"}}>Para jugadores que quieren explorar el mercado y builds META.</p>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:24}}>
                {["✓ Mercado en vivo (todas las ciudades)","✓ Builds META completas","✓ Precios e imágenes de ítems","✓ Top Players","✗ Tracker de fama (Pro)","✗ Guild dashboard (Pro)","✗ Favoritos del mercado (Pro)"].map((f,i)=>(
                  <div key={i} style={{fontSize:12,color:f.startsWith("✗")?"rgba(255,255,255,.2)":"rgba(255,255,255,.65)",fontFamily:"monospace",display:"flex",gap:8}}>
                    <span style={{color:f.startsWith("✗")?"#ef444460":"#22c55e",flexShrink:0}}>{f[0]}</span>
                    <span>{f.slice(2)}</span>
                  </div>
                ))}
              </div>
              <button onClick={()=>window.location.href="/dashboard"} style={{width:"100%",padding:"11px",borderRadius:9,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.15)",color:"rgba(255,255,255,.7)",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"monospace",letterSpacing:2,transition:"all .2s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.13)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.07)"}>
                CREAR CUENTA GRATIS →
              </button>
            </div>

            {/* PRO */}
            <div style={{background:"linear-gradient(145deg,rgba(30,20,5,.95),rgba(20,14,4,.98))",border:"2px solid rgba(201,168,76,.5)",borderRadius:18,padding:28,position:"relative",overflow:"hidden",boxShadow:"0 0 40px rgba(201,168,76,.15)"}}>
              {/* Popular badge */}
              <div style={{position:"absolute",top:16,right:16,fontSize:8,padding:"3px 10px",borderRadius:20,background:"rgba(201,168,76,.25)",border:"1px solid rgba(201,168,76,.5)",color:"#c9a84c",fontFamily:"monospace",letterSpacing:1}}>MÁS POPULAR</div>
              <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:"linear-gradient(90deg,transparent,#c9a84c,transparent)"}}/>
              <div style={{fontSize:9,letterSpacing:3,color:"rgba(201,168,76,.7)",fontFamily:"monospace",marginBottom:12}}>PLAN PRO</div>
              <div style={{fontSize:36,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif",marginBottom:4}}>$2<span style={{fontSize:14,color:"rgba(201,168,76,.5)",fontWeight:400}}>/mes</span></div>
              <p style={{fontSize:12,color:"rgba(255,255,255,.45)",marginBottom:20,lineHeight:1.6,fontFamily:"'Crimson Text',serif"}}>Para guild leaders y farmers serios que quieren dominar Albion.</p>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:24}}>
                {["✓ Todo lo del plan Gratis","✓ Tracker de fama en tiempo real","✓ Guild dashboard completo","✓ Agregar y gestionar miembros","✓ Sesiones con historial y stats","✓ Favoritos del mercado con alertas","✓ Soporte prioritario"].map((f,i)=>(
                  <div key={i} style={{fontSize:12,color:"rgba(255,255,255,.75)",fontFamily:"monospace",display:"flex",gap:8}}>
                    <span style={{color:"#c9a84c",flexShrink:0}}>✓</span>
                    <span>{f.slice(2)}</span>
                  </div>
                ))}
              </div>
              {/* STRIPE LINK — reemplaza href con tu link de Stripe */}
              <a href="https://buy.stripe.com/TU_LINK_AQUI" target="_blank" rel="noopener noreferrer" style={{display:"block",width:"100%",padding:"12px",borderRadius:9,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"monospace",letterSpacing:2,textAlign:"center",textDecoration:"none",boxShadow:"0 4px 20px rgba(201,168,76,.4)",transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(201,168,76,.55)";}} onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 4px 20px rgba(201,168,76,.4)";}}>
                💳 SUSCRIBIRSE CON STRIPE
              </a>
              <div style={{textAlign:"center",marginTop:8,fontSize:9,color:"rgba(255,255,255,.2)",fontFamily:"monospace"}}>Cancela cuando quieras · Pago seguro</div>
            </div>
          </div>
          {/* Guarantee */}
          <div style={{textAlign:"center",marginTop:28,display:"flex",gap:24,justifyContent:"center",flexWrap:"wrap"}}>
            {["🔒 Pago seguro con Stripe","❌ Sin contratos","🔄 Cancela cuando quieras","💬 Soporte en español"].map(t=>(
              <div key={t} style={{fontSize:11,color:"rgba(255,255,255,.25)",fontFamily:"monospace"}}>{t}</div>
            ))}
          </div>
        </div>
      </section>

      {/* SOPORTE */}
      <section id="soporte" style={{padding:"60px 0",background:"#0a0704",position:"relative",zIndex:2}}>
        <div style={{maxWidth:700,margin:"0 auto",padding:"0 24px",textAlign:"center"}}>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(201,168,76,.3),transparent)",marginBottom:40}}/>
          <div style={{fontSize:9,letterSpacing:4,color:"rgba(201,168,76,.6)",fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>💬 AYUDA</div>
          <h2 style={{fontSize:"clamp(20px,4vw,32px)",color:"#c9a84c",fontWeight:700,marginBottom:14}}>Soporte</h2>
          <p style={{fontSize:15,color:"rgba(255,255,255,.4)",lineHeight:1.7,marginBottom:28,fontFamily:"'Crimson Text',serif"}}>¿Problemas con el tracker? ¿Bug encontrado? Escríbenos y respondemos en menos de 24 horas.</p>
          <a href="mailto:admin@fameforge.online" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"14px 28px",borderRadius:10,background:"rgba(201,168,76,.12)",border:"1px solid rgba(201,168,76,.35)",color:"#c9a84c",fontSize:16,textDecoration:"none",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,transition:"all .22s"}}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(201,168,76,.22)";e.currentTarget.style.borderColor="rgba(201,168,76,.6)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(201,168,76,.12)";e.currentTarget.style.borderColor="rgba(201,168,76,.35)";}}>
            📧 admin@fameforge.online
          </a>
          <div style={{display:"flex",gap:20,justifyContent:"center",marginTop:20,flexWrap:"wrap"}}>
            {["⏱ Respuesta en <24h","🌐 Soporte en Español","🔧 Soporte Técnico"].map(s=><div key={s} style={{fontSize:11,color:"rgba(255,255,255,.25)",fontFamily:"'JetBrains Mono',monospace"}}>{s}</div>)}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{padding:"28px 32px",borderTop:"1px solid rgba(255,255,255,.06)",background:"#080502",position:"relative",zIndex:2}}>
        <div style={{maxWidth:1100,margin:"0 auto",display:"flex",flexWrap:"wrap",gap:16,justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:18}}>⚔️</span>
            <span style={{fontSize:17,color:"#c9a84c",fontWeight:700,fontFamily:"'Cinzel',serif"}}>FameForge</span>
          </div>
          <div style={{fontSize:8,color:"rgba(255,255,255,.1)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,textAlign:"center",lineHeight:1.9}}>NOT AFFILIATED WITH SANDBOX INTERACTIVE GMBH<br/>FOR ENTERTAINMENT PURPOSES ONLY</div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <a href="mailto:admin@fameforge.online" style={{fontSize:10,color:"rgba(255,255,255,.2)",fontFamily:"'JetBrains Mono',monospace",textDecoration:"none"}}>admin@fameforge.online</a>
            <div style={{width:1,height:12,background:"rgba(255,255,255,.1)"}}/>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <div style={{width:15,height:15,borderRadius:4,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"white",fontWeight:700}}>U</div>
              <span style={{fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2}}>UMBRYON AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
