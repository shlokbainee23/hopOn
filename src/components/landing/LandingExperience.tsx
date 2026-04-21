import { SlideTrack } from "@/components/SlideTrack";
import { S1_Hero } from "@/components/slides/S1_Hero";
import { S2_HowItWorks } from "@/components/slides/S2_HowItWorks";
import { S3_Features } from "@/components/slides/S3_Features";
import { S4_LivePreview } from "@/components/slides/S4_LivePreview";
import { S5_SocialProof } from "@/components/slides/S5_SocialProof";
import { S6_FinalCTA } from "@/components/slides/S6_FinalCTA";

/**
 * HopOn landing — full-viewport slides (wheel / keys / swipe / progress bar).
 */
export function LandingExperience() {
  const slides = [
    <S1_Hero key="s1" />,
    <S2_HowItWorks key="s2" />,
    <S3_Features key="s3" />,
    <S4_LivePreview key="s4" />,
    <S5_SocialProof key="s5" />,
    <S6_FinalCTA key="s6" />,
  ];

  return <SlideTrack slides={slides} />;
}
