"use client";

import { Button } from "../ui/button";
import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import LocationPicker from "./form/location-picker";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

export default function MapView({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const tCommon = useTranslations("Common");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="icon"
          className=""
          variant="ghost"
          aria-label={tCommon("ViewOnMap")}
        >
          <MapPin />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl" showCloseButton={false}>
        <DialogTitle className="sr-only">{tCommon("ViewOnMap")}</DialogTitle>
        <LocationPicker
          value={{
            latitude,
            longitude,
          }}
          onChange={() => {}}
        />
      </DialogContent>
    </Dialog>
  );
}
