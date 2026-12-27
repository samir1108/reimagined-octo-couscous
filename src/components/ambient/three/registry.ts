/**
 * THREE_AMBIENT_SCENES — registry.
 */

import type { ComponentType } from "react";
import AbyssScene from "./scenes/AbyssScene";
import AjnaScene from "./scenes/AjnaScene";
import AlienScene from "./scenes/AlienScene";
import AnahataScene from "./scenes/AnahataScene";
import AncientuniverseScene from "./scenes/AncientuniverseScene";
import AuroraScene from "./scenes/AuroraScene";
import AuroralakeScene from "./scenes/AuroralakeScene";
import BalloonsScene from "./scenes/BalloonsScene";
import BambooScene from "./scenes/BambooScene";
import BlackholeScene from "./scenes/BlackholeScene";
import BorealisScene from "./scenes/BorealisScene";
import BrahmacreationScene from "./scenes/BrahmacreationScene";
import CanyonScene from "./scenes/CanyonScene";
import CaveScene from "./scenes/CaveScene";
import CelestialobsScene from "./scenes/CelestialobsScene";
import ChimesScene from "./scenes/ChimesScene";
import CityScene from "./scenes/CityScene";
import CloudseaScene from "./scenes/CloudseaScene";
import ColoroceanScene from "./scenes/ColoroceanScene";
import CometScene from "./scenes/CometScene";
import CoralScene from "./scenes/CoralScene";
import CosmicvoidScene from "./scenes/CosmicvoidScene";
import CosmosScene from "./scenes/CosmosScene";
import CrystalScene from "./scenes/CrystalScene";
import CrystaldreamsScene from "./scenes/CrystaldreamsScene";
import DeepreefScene from "./scenes/DeepreefScene";
import DeviScene from "./scenes/DeviScene";
import DimensionshiftScene from "./scenes/DimensionshiftScene";
import DreamarchitectureScene from "./scenes/DreamarchitectureScene";
import DunesScene from "./scenes/DunesScene";
import DuskScene from "./scenes/DuskScene";
import EmberfallScene from "./scenes/EmberfallScene";
import EmberfieldScene from "./scenes/EmberfieldScene";
import EmberlakeScene from "./scenes/EmberlakeScene";
import EmbersScene from "./scenes/EmbersScene";
import FallsScene from "./scenes/FallsScene";
import FireworksScene from "./scenes/FireworksScene";
import FiveelementsScene from "./scenes/FiveelementsScene";
import FloatingislandsScene from "./scenes/FloatingislandsScene";
import ForestScene from "./scenes/ForestScene";
import FractalforestScene from "./scenes/FractalforestScene";
import FractaltempleScene from "./scenes/FractaltempleScene";
import FrostScene from "./scenes/FrostScene";
import GaneshaScene from "./scenes/GaneshaScene";
import GardenScene from "./scenes/GardenScene";
import GardenlightScene from "./scenes/GardenlightScene";
import GlobeScene from "./scenes/GlobeScene";
import GlowtideScene from "./scenes/GlowtideScene";
import GurukulforestScene from "./scenes/GurukulforestScene";
import HanumanScene from "./scenes/HanumanScene";
import HarborScene from "./scenes/HarborScene";
import InfiniteflowerScene from "./scenes/InfiniteflowerScene";
import InfiniteuniverseScene from "./scenes/InfiniteuniverseScene";
import KailashScene from "./scenes/KailashScene";
import KaleidoscopeScene from "./scenes/KaleidoscopeScene";
import KitesScene from "./scenes/KitesScene";
import KoiScene from "./scenes/KoiScene";
import KundaliniScene from "./scenes/KundaliniScene";
import LakshmiScene from "./scenes/LakshmiScene";
import LanternsScene from "./scenes/LanternsScene";
import LavaScene from "./scenes/LavaScene";
import LighthouseScene from "./scenes/LighthouseScene";
import LiquiduniverseScene from "./scenes/LiquiduniverseScene";
import MandalaScene from "./scenes/MandalaScene";
import ManipuraScene from "./scenes/ManipuraScene";
import MeadowScene from "./scenes/MeadowScene";
import MeshScene from "./scenes/MeshScene";
import MeteorsScene from "./scenes/MeteorsScene";
import MilkywayoceanScene from "./scenes/MilkywayoceanScene";
import MistScene from "./scenes/MistScene";
import MoonlakeScene from "./scenes/MoonlakeScene";
import MuladharaScene from "./scenes/MuladharaScene";
import MushroomsScene from "./scenes/MushroomsScene";
import NalandaScene from "./scenes/NalandaScene";
import NebulaScene from "./scenes/NebulaScene";
import NebuladreamScene from "./scenes/NebuladreamScene";
import NeoncityScene from "./scenes/NeoncityScene";
import NeonjungleScene from "./scenes/NeonjungleScene";
import OceanScene from "./scenes/OceanScene";
import OnsenScene from "./scenes/OnsenScene";
import PlanetaryScene from "./scenes/PlanetaryScene";
import PoolScene from "./scenes/PoolScene";
import PrismScene from "./scenes/PrismScene";
import PuddleScene from "./scenes/PuddleScene";
import PulsarScene from "./scenes/PulsarScene";
import RainScene from "./scenes/RainScene";
import RainbowScene from "./scenes/RainbowScene";
import RainbowdimensionScene from "./scenes/RainbowdimensionScene";
import RamayodhyaScene from "./scenes/RamayodhyaScene";
import SahasraraScene from "./scenes/SahasraraScene";
import SakuraScene from "./scenes/SakuraScene";
import SandstormScene from "./scenes/SandstormScene";
import SaraswatiScene from "./scenes/SaraswatiScene";
import SaturnScene from "./scenes/SaturnScene";
import ShivacosmicScene from "./scenes/ShivacosmicScene";
import SnowScene from "./scenes/SnowScene";
import SriyantraScene from "./scenes/SriyantraScene";
import StardustScene from "./scenes/StardustScene";
import StarfallScene from "./scenes/StarfallScene";
import StormScene from "./scenes/StormScene";
import SunflowersScene from "./scenes/SunflowersScene";
import SupernovaScene from "./scenes/SupernovaScene";
import SvadhisthanaScene from "./scenes/SvadhisthanaScene";
import SynthScene from "./scenes/SynthScene";
import TakshashilaScene from "./scenes/TakshashilaScene";
import TantratempleScene from "./scenes/TantratempleScene";
import TeahouseScene from "./scenes/TeahouseScene";
import TidepoolScene from "./scenes/TidepoolScene";
import TrainScene from "./scenes/TrainScene";
import TwilightScene from "./scenes/TwilightScene";
import VaikunthScene from "./scenes/VaikunthScene";
import VinylScene from "./scenes/VinylScene";
import VishnuScene from "./scenes/VishnuScene";
import VishuddhaScene from "./scenes/VishuddhaScene";
import VoidpulseScene from "./scenes/VoidpulseScene";
import VrindavanScene from "./scenes/VrindavanScene";
import WhiteholeScene from "./scenes/WhiteholeScene";
import WindmillsScene from "./scenes/WindmillsScene";
import WormholeScene from "./scenes/WormholeScene";
import ZenScene from "./scenes/ZenScene";

export const THREE_AMBIENT_SCENES: Record<string, ComponentType> = {
  abyss: AbyssScene,
  ajna: AjnaScene,
  alien: AlienScene,
  anahata: AnahataScene,
  ancientuniverse: AncientuniverseScene,
  aurora: AuroraScene,
  auroralake: AuroralakeScene,
  balloons: BalloonsScene,
  bamboo: BambooScene,
  blackhole: BlackholeScene,
  borealis: BorealisScene,
  brahmacreation: BrahmacreationScene,
  canyon: CanyonScene,
  cave: CaveScene,
  celestialobs: CelestialobsScene,
  chimes: ChimesScene,
  city: CityScene,
  cloudsea: CloudseaScene,
  colorocean: ColoroceanScene,
  comet: CometScene,
  coral: CoralScene,
  cosmicvoid: CosmicvoidScene,
  cosmos: CosmosScene,
  crystal: CrystalScene,
  crystaldreams: CrystaldreamsScene,
  deepreef: DeepreefScene,
  devi: DeviScene,
  dimensionshift: DimensionshiftScene,
  dreamarchitecture: DreamarchitectureScene,
  dunes: DunesScene,
  dusk: DuskScene,
  emberfall: EmberfallScene,
  emberfield: EmberfieldScene,
  emberlake: EmberlakeScene,
  embers: EmbersScene,
  falls: FallsScene,
  fireworks: FireworksScene,
  fiveelements: FiveelementsScene,
  floatingislands: FloatingislandsScene,
  forest: ForestScene,
  fractalforest: FractalforestScene,
  fractaltemple: FractaltempleScene,
  frost: FrostScene,
  ganesha: GaneshaScene,
  garden: GardenScene,
  gardenlight: GardenlightScene,
  globe: GlobeScene,
  glowtide: GlowtideScene,
  gurukulforest: GurukulforestScene,
  hanuman: HanumanScene,
  harbor: HarborScene,
  infiniteflower: InfiniteflowerScene,
  infiniteuniverse: InfiniteuniverseScene,
  kailash: KailashScene,
  kaleidoscope: KaleidoscopeScene,
  kites: KitesScene,
  koi: KoiScene,
  kundalini: KundaliniScene,
  lakshmi: LakshmiScene,
  lanterns: LanternsScene,
  lava: LavaScene,
  lighthouse: LighthouseScene,
  liquiduniverse: LiquiduniverseScene,
  mandala: MandalaScene,
  manipura: ManipuraScene,
  meadow: MeadowScene,
  mesh: MeshScene,
  meteors: MeteorsScene,
  milkywayocean: MilkywayoceanScene,
  mist: MistScene,
  moonlake: MoonlakeScene,
  muladhara: MuladharaScene,
  mushrooms: MushroomsScene,
  nalanda: NalandaScene,
  nebula: NebulaScene,
  nebuladream: NebuladreamScene,
  neoncity: NeoncityScene,
  neonjungle: NeonjungleScene,
  ocean: OceanScene,
  onsen: OnsenScene,
  planetary: PlanetaryScene,
  pool: PoolScene,
  prism: PrismScene,
  puddle: PuddleScene,
  pulsar: PulsarScene,
  rain: RainScene,
  rainbow: RainbowScene,
  rainbowdimension: RainbowdimensionScene,
  ramayodhya: RamayodhyaScene,
  sahasrara: SahasraraScene,
  sakura: SakuraScene,
  sandstorm: SandstormScene,
  saraswati: SaraswatiScene,
  saturn: SaturnScene,
  shivacosmic: ShivacosmicScene,
  snow: SnowScene,
  sriyantra: SriyantraScene,
  stardust: StardustScene,
  starfall: StarfallScene,
  storm: StormScene,
  sunflowers: SunflowersScene,
  supernova: SupernovaScene,
  svadhisthana: SvadhisthanaScene,
  synth: SynthScene,
  takshashila: TakshashilaScene,
  tantratemple: TantratempleScene,
  teahouse: TeahouseScene,
  tidepool: TidepoolScene,
  train: TrainScene,
  twilight: TwilightScene,
  vaikunth: VaikunthScene,
  vinyl: VinylScene,
  vishnu: VishnuScene,
  vishuddha: VishuddhaScene,
  voidpulse: VoidpulseScene,
  vrindavan: VrindavanScene,
  whitehole: WhiteholeScene,
  windmills: WindmillsScene,
  wormhole: WormholeScene,
  zen: ZenScene,
};

export function has3DScene(id: string): boolean {
  return THREE_AMBIENT_SCENES[id] !== undefined;
}
