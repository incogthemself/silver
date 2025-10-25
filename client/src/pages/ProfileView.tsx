import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ViewCounterBadge } from "@/components/ViewCounterBadge";
import { BackgroundMedia } from "@/components/BackgroundMedia";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { Profile, ProfileVisuals } from "@shared/schema";
import { DEFAULT_AVATAR } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Pencil, Volume2, VolumeX } from "lucide-react";
import { SiSnapchat, SiDiscord, SiX, SiInstagram, SiTiktok, SiYoutube, SiGithub, SiTwitch } from "react-icons/si";
import { useAuth } from "@/lib/auth";

export default function ProfileView() {
  const { username } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: profile, isLoading } = useQuery<Profile>({
    queryKey: ["/api/profiles", username],
    enabled: !!username,
  });

  const { data: visuals } = useQuery<ProfileVisuals>({
    queryKey: ["/api/profiles", username, "visuals"],
    enabled: !!username,
  });

  const [volume, setVolume] = useState(() => {
    const saved = sessionStorage.getItem(`profile-volume-${username}`);
    return saved ? parseInt(saved) : 50;
  });
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  useEffect(() => {
    if (visuals && !sessionStorage.getItem(`profile-volume-${username}`)) {
      setVolume(visuals.audioInitialVolume);
    }
  }, [visuals, username]);

  useEffect(() => {
    sessionStorage.setItem(`profile-volume-${username}`, volume.toString());
  }, [volume, username]);

  const incrementViewMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/profiles/${username}/view`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles", username] });
    },
  });

  useEffect(() => {
    incrementViewMutation.mutate();
  }, [username]);

  const getAvatarSizeClasses = () => {
    if (!visuals) return "w-24 h-24 md:w-32 md:h-32 lg:w-48 lg:h-48";
    switch (visuals.avatarScale) {
      case "small":
        return "w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24";
      case "medium":
        return "w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40";
      case "large":
        return "w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48";
      default:
        return "w-24 h-24 md:w-32 md:h-32 lg:w-48 lg:h-48";
    }
  };

  const getLayoutClasses = () => {
    if (!visuals) return "flex flex-col items-center text-center space-y-4 md:space-y-6";
    switch (visuals.preset) {
      case "minimalist":
        return "flex flex-col items-center text-center space-y-3 md:space-y-4";
      case "centered":
        return "flex flex-col items-center text-center space-y-4 md:space-y-6";
      case "left-aligned":
        return "flex flex-col items-start text-left space-y-4 md:space-y-6";
      case "compact":
        return "flex flex-col items-center text-center space-y-2 md:space-y-3";
      default:
        return "flex flex-col items-center text-center space-y-4 md:space-y-6";
    }
  };

  const getOverlayStyles = () => {
    if (!visuals || visuals.overlayType === "none") return {};
    const opacity = visuals.overlayIntensity / 100;
    switch (visuals.overlayType) {
      case "dark":
        return { backgroundColor: `rgba(0, 0, 0, ${opacity})` };
      case "blur":
        return { 
          backgroundColor: `rgba(0, 0, 0, ${opacity / 2})`,
          backdropFilter: 'blur(12px)'
        };
      case "gradient":
        return { 
          background: `linear-gradient(to bottom, rgba(0, 0, 0, ${opacity}), transparent)`
        };
      default:
        return {};
    }
  };

  const getMetadataPositionClasses = () => {
    if (!visuals) return "bottom-6 left-6";
    switch (visuals.metadataAlignment) {
      case "bottom-left":
        return "bottom-6 left-6";
      case "bottom-center":
        return "bottom-6 left-1/2 -translate-x-1/2";
      case "top-left":
        return "top-20 left-6";
      case "top-right":
        return "top-20 right-6";
      default:
        return "bottom-6 left-6";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground text-lg">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-2">Profile Not Found</h2>
            <p className="text-muted-foreground">
              The profile @{username} doesn't exist.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <BackgroundMedia
        videoUrl={profile.backgroundVideo}
        videoMuted={profile.backgroundVideoMuted === 1}
        audioUrl={profile.backgroundAudio}
        volume={volume / 100}
        audioAutoplay={visuals?.audioAutoplay === 1}
      />

      {visuals && visuals.overlayType !== "none" && (
        <div 
          className="fixed inset-0 pointer-events-none z-[5]" 
          style={getOverlayStyles()}
        />
      )}

      <div className={`fixed ${getMetadataPositionClasses()} z-40`}>
        <ViewCounterBadge count={profile.viewCount} />
      </div>

      {(profile.backgroundAudio || profile.backgroundVideo) && (
        <div className="fixed top-6 left-6 z-50 flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
            className="rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white"
            data-testid="button-audio-control"
          >
            {volume > 0 ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>
          {showVolumeSlider && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-3 w-40" data-testid="volume-slider-container">
              <Slider
                min={0}
                max={100}
                step={10}
                value={[volume]}
                onValueChange={(vals) => setVolume(vals[0])}
                data-testid="slider-volume"
                className="w-full"
              />
            </div>
          )}
        </div>
      )}

      {user && profile.userId === user.id && (
        <Button
          size="icon"
          variant="default"
          onClick={() => setLocation(`/${username}/edit`)}
          className="fixed top-6 right-6 z-50 rounded-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/50 hover:shadow-primary/70 transition-all"
          data-testid="button-edit-profile"
        >
          <Pencil className="w-5 h-5" />
        </Button>
      )}

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-md md:max-w-2xl">
          <div className={getLayoutClasses()}>
            <Avatar className={`${getAvatarSizeClasses()} border-4 border-white/20 shadow-2xl`} data-testid="img-profile-picture">
              <AvatarImage src={profile.profilePicture || DEFAULT_AVATAR} alt={profile.displayName || profile.username} />
              <AvatarFallback className="text-3xl md:text-4xl lg:text-6xl font-bold bg-gradient-to-br from-primary to-purple-600 text-primary-foreground">
                {(profile.displayName || profile.username).charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1 md:space-y-2">
              <h1 
                className="text-2xl md:text-4xl lg:text-5xl font-bold text-white drop-shadow-lg"
                data-testid="text-display-name"
              >
                {profile.displayName || profile.username}
              </h1>
              <p className="text-sm md:text-base text-white/80" data-testid="text-username">
                @{profile.username}
              </p>
            </div>

            {profile.bio && (
              <p className="text-sm md:text-base text-white/90 max-w-sm md:max-w-lg leading-relaxed px-4" data-testid="text-bio">
                {profile.bio}
              </p>
            )}

            {(profile.snapchat || profile.discord || profile.twitter || profile.instagram || 
              profile.tiktok || profile.youtube || profile.github || profile.twitch) && (
              <div className="flex flex-wrap gap-3 md:gap-4 justify-center pt-2 md:pt-4" data-testid="social-links">
                    {profile.snapchat && (
                      <a
                        href={profile.snapchat}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-snapchat"
                      >
                        <SiSnapchat className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.discord && (
                      <a
                        href={profile.discord}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-discord"
                      >
                        <SiDiscord className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.twitter && (
                      <a
                        href={profile.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-twitter"
                      >
                        <SiX className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.instagram && (
                      <a
                        href={profile.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-instagram"
                      >
                        <SiInstagram className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.tiktok && (
                      <a
                        href={profile.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-tiktok"
                      >
                        <SiTiktok className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.youtube && (
                      <a
                        href={profile.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-youtube"
                      >
                        <SiYoutube className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.github && (
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-github"
                      >
                        <SiGithub className="w-5 h-5 md:w-6 md:h-6 text-white" />
                      </a>
                    )}
                    {profile.twitch && (
                      <a
                        href={profile.twitch}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-elevate active-elevate-2 p-2.5 md:p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 transition-all"
                        data-testid="link-twitch"
                      >
                        <SiTwitch className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
