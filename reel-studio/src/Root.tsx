import React from "react";
import { Still, Composition, Folder } from "remotion";
import { Reel } from "./reel/Reel";
import { FPS, TOTAL_FRAMES } from "./reel/timeline";
import { MetaReel, TOTAL_FRAMES as META_FRAMES } from "./meta/MetaReel";
import { META_HI } from "./meta/MetaReelHi";
import { GOOGLE_EN, GOOGLE_HI } from "./meta/GoogleReel";
import { MSFT_EN, MSFT_HI, MSFT_HI_HOUSE } from "./meta/MicrosoftReel";
import { Motivation, MOTIV_FPS, MOTIV_FRAMES } from "./motiv/Motivation";
import { LiquidityReel, LIQ_SEC } from "./liquidity/LiquidityReel";
import { NoCostEmiReel, EMI_SEC } from "./emi/NoCostEmiReel";
import { EmiCover } from "./emi/EmiCover";
import { MinDueReel, MIN_DUE_SEC } from "./cc/MinDueReel";
import { GuardUncleReel, GUARD_UNCLE_SEC } from "./guarduncle/GuardUncleReel";
import { MangoReel, MANGO_SEC } from "./mango/MangoReel";
import { BrokerTrapReel, BROKER_TRAP_SEC } from "./brokertrap/BrokerTrapReel";
import { FlatRateReel, FLAT_RATE_SEC } from "./flatrate/FlatRateReel";
import { CIBIL_SEC, CibilReel } from "./cibil/CibilReel";
import { MangoCover } from "./mango/MangoCover";
import { CABTRAP_SEC, CabTrapReel } from "./cabtrap/CabTrapReel";
import { CibilCover } from "./cibil/CibilCover";
import { CabTrapCover } from "./cabtrap/CabTrapCover";
import { GuardUncleCover } from "./guarduncle/GuardUncleCover";
import { BrokerTrapCover } from "./brokertrap/BrokerTrapCover";
import { FlatRateCover } from "./flatrate/FlatRateCover";
import { InflationCover } from "./inflation/InflationCover";
import { InflationReel, INFLATION_SEC } from "./inflation/InflationReel";
import { StarterReel, STARTER_SEC } from "./storykit/StarterReel";
import { Ep1Board, Ep1BoardSheet } from "./storyboard/Ep1Board";
import { Ep1Motion, EP1M_FPS, EP1M_SEC } from "./storyboard/Ep1Motion";
import { Ep1Vertical, EP1V_SEC } from "./storyboard/Ep1Vertical";
import { Ep1Full, EP1F_SEC, type Ep1Props } from "./storyboard/Ep1Full";
import { AppleBoard, AppleBoardSheet } from "./storyboard/AppleBoard";
import { Ep4AppleBoard, Ep4AppleBoardSheet } from "./storyboard/Ep4AppleBoard";
import { Ep4Apple, EP4A_SEC } from "./storyboard/Ep4Apple";
import { Ep4Collage, EP4C_SEC } from "./storyboard/Ep4Collage";

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="WhatsApp-19B">
      {/* Same 16:9 frame as the reference videos */}
      <Composition id="Reel16x9" component={Reel} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_FRAMES} />
      {/* Vertical version for Reels / Shorts / TikTok */}
      <Composition id="Reel9x16" component={Reel} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_FRAMES} />
    </Folder>
    <Folder name="Meta-Scale-14B">
      <Composition id="MetaScale16x9" component={MetaReel} width={1920} height={1080} fps={30} durationInFrames={META_FRAMES} />
      <Composition id="MetaScale9x16" component={MetaReel} width={1080} height={1920} fps={30} durationInFrames={META_FRAMES} />
    </Folder>
    <Folder name="Meta-Scale-14B-Hindi">
      <Composition id="MetaScaleHi16x9" component={META_HI.Reel} width={1920} height={1080} fps={30} durationInFrames={META_HI.totalFrames} />
      <Composition id="MetaScaleHi9x16" component={META_HI.Reel} width={1080} height={1920} fps={30} durationInFrames={META_HI.totalFrames} />
    </Folder>
    <Folder name="Google-Shazeer-27B">
      <Composition id="Google16x9" component={GOOGLE_EN.Reel} width={1920} height={1080} fps={30} durationInFrames={GOOGLE_EN.totalFrames} />
      <Composition id="GoogleHi16x9" component={GOOGLE_HI.Reel} width={1920} height={1080} fps={30} durationInFrames={GOOGLE_HI.totalFrames} />
    </Folder>
    <Folder name="Microsoft-OpenAI-13B">
      <Composition id="Msft16x9" component={MSFT_EN.Reel} width={1920} height={1080} fps={30} durationInFrames={MSFT_EN.totalFrames} />
      <Composition id="MsftHi16x9" component={MSFT_HI.Reel} width={1920} height={1080} fps={30} durationInFrames={MSFT_HI.totalFrames} />
      {/* reference "house" style: fast noun-cut hook, centred captions, yellow-marker press inserts */}
      <Composition id="MsftHiHouse16x9" component={MSFT_HI_HOUSE.Reel} width={1920} height={1080} fps={30} durationInFrames={MSFT_HI_HOUSE.totalFrames} />
    </Folder>
    <Folder name="Broker-Trap">
      <Composition id="GuardUncle9x16" component={GuardUncleReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(GUARD_UNCLE_SEC * 60)} />
      <Composition id="CabTrap9x16" component={CabTrapReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(CABTRAP_SEC * 60)} />
      <Composition id="Cibil9x16" component={CibilReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(CIBIL_SEC * 60)} />
      <Composition id="Mango9x16" component={MangoReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(MANGO_SEC * 60)} />
      <Composition id="BrokerTrap9x16" component={BrokerTrapReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(BROKER_TRAP_SEC * 60)} />
    </Folder>
    <Folder name="Flat-Rate">
      <Composition id="FlatRate9x16" component={FlatRateReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(FLAT_RATE_SEC * 60)} />
      <Still id="FlatRateCover" component={FlatRateCover} width={1080} height={1920} />
      <Still id="MangoCover" component={MangoCover} width={1080} height={1920} />
      <Still id="CabTrapCover" component={CabTrapCover} width={1080} height={1920} />
      <Still id="CibilCover" component={CibilCover} width={1080} height={1920} />
      <Still id="GuardUncleCover" component={GuardUncleCover} width={1080} height={1920} />
      <Still id="BrokerTrapCover" component={BrokerTrapCover} width={1080} height={1920} />
    </Folder>
    <Folder name="Story-Starter">
      {/* silent demo of the animated story kit (skill: animated-story-reels) */}
      <Composition id="StoryStarter9x16" component={StarterReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(STARTER_SEC * 60)} />
    </Folder>
    <Folder name="Inflation-Samosa">
      <Still id="InflationCover" component={InflationCover} width={1080} height={1920} />
      <Composition id="Inflation9x16" component={InflationReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(INFLATION_SEC * 60)} />
    </Folder>
    <Folder name="Min-Due">
      <Composition id="MinDue9x16" component={MinDueReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(MIN_DUE_SEC * 60)} />
    </Folder>
    <Folder name="No-Cost-EMI">
      <Still id="NoCostEmiCover" component={EmiCover} width={1080} height={1920} />
      <Composition id="NoCostEmi9x16" component={NoCostEmiReel} width={1080} height={1920} fps={60} durationInFrames={Math.round(EMI_SEC * 60)} />
    </Folder>
    <Folder name="Liquidity-Chai">
      <Composition id="LiquidityChai9x16" component={LiquidityReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(LIQ_SEC * 30)} />
    </Folder>
    <Folder name="Motivation">
      <Composition id="LoseEverything9x16" component={Motivation} width={1080} height={1920} fps={MOTIV_FPS} durationInFrames={MOTIV_FRAMES} />
      <Composition id="LoseEverything16x9" component={Motivation} width={1920} height={1080} fps={MOTIV_FPS} durationInFrames={MOTIV_FRAMES} />
    </Folder>
    <Folder name="Storyboards">
      <Composition id="Ep1Board" component={Ep1Board} width={1920} height={1080} fps={30} durationInFrames={9} />
      <Composition id="Ep1Motion16x9" component={Ep1Motion} width={1920} height={1080} fps={EP1M_FPS} durationInFrames={Math.round(EP1M_SEC * EP1M_FPS)} />
      <Composition id="Ep1Motion9x16" component={Ep1Motion} width={1080} height={1920} fps={EP1M_FPS} durationInFrames={Math.round(EP1M_SEC * EP1M_FPS)} />
      <Composition id="Ep1Vertical" component={Ep1Vertical} width={1080} height={1920} fps={30} durationInFrames={Math.round(EP1V_SEC * 30)} />
      <Composition id="Ep4CollageEn9x16" component={Ep4Collage} width={1080} height={1920} fps={30} durationInFrames={Math.round(EP4C_SEC * 30)} />
      <Composition id="Ep4Apple9x16" component={Ep4Apple} width={1080} height={1920} fps={30} durationInFrames={Math.round(EP4A_SEC * 30)} />
      <Composition id="Ep4AppleSkill9x16" component={Ep4Apple} defaultProps={{ bg: "skill" as const }} width={1080} height={1920} fps={30} durationInFrames={Math.round(EP4A_SEC * 30)} />
      <Composition id="Ep4AppleBoard" component={Ep4AppleBoard} width={1080} height={1920} fps={30} durationInFrames={17} />
      <Composition id="Ep4AppleBoardSheet" component={Ep4AppleBoardSheet} width={1520} height={1530} fps={30} durationInFrames={1} />
      <Composition id="AppleBoard" component={AppleBoard} width={1080} height={1920} fps={30} durationInFrames={9} />
      <Composition id="AppleBoardSheet" component={AppleBoardSheet} width={1580} height={1400} fps={30} durationInFrames={1} />
      <Composition id="Ep1Full9x16" component={Ep1Full} width={1080} height={1920} fps={30} durationInFrames={Math.round(EP1F_SEC * 30)} />
      {/* the same episode re-timed to another voice take: pass --props with { vo, warp, durationSec } from scripts/warp_props.py */}
      <Composition
        id="Ep1FullRetimed9x16"
        component={Ep1Full}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={Math.round(EP1F_SEC * 30)}
        defaultProps={{} as Ep1Props}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.round(((props as Ep1Props).durationSec ?? EP1F_SEC) * 30) })}
      />
      <Composition id="Ep1BoardSheet" component={Ep1BoardSheet} width={1880} height={1350} fps={30} durationInFrames={1} />
    </Folder>
  </>
);
