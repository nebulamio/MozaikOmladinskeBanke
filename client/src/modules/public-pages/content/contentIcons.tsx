import type { ComponentType } from "react";
import { CONTENT_ICON, type ContentIcon } from "@shared/constants/pageBlock.const";
import * as Icons from "../../../components/ui/icons";

export const CONTENT_ICONS: Record<ContentIcon, ComponentType<{ className?: string }>> = {
  [CONTENT_ICON.SHIELD]: Icons.ShieldIcon,
  [CONTENT_ICON.TARGET]: Icons.TargetIcon,
  [CONTENT_ICON.ROCKET]: Icons.RocketIcon,
  [CONTENT_ICON.IDEA]: Icons.IdeaIcon,
  [CONTENT_ICON.GROWTH]: Icons.GrowthIcon,
  [CONTENT_ICON.USER]: Icons.UserIcon,
  [CONTENT_ICON.PEOPLE]: Icons.PeopleIcon,
  [CONTENT_ICON.BUILDING]: Icons.BuildingIcon,
  [CONTENT_ICON.GRADUATION]: Icons.GraduationIcon,
  [CONTENT_ICON.BOOK]: Icons.BookIcon,
  [CONTENT_ICON.CALENDAR]: Icons.CalendarIcon,
  [CONTENT_ICON.CLOCK]: Icons.ClockIcon,
  [CONTENT_ICON.MESSAGE]: Icons.MessageIcon,
  [CONTENT_ICON.MAIL]: Icons.MailIcon,
  [CONTENT_ICON.PHONE]: Icons.PhoneIcon,
  [CONTENT_ICON.LOCATION]: Icons.LocationIcon,
  [CONTENT_ICON.GLOBE]: Icons.GlobeIcon,
  [CONTENT_ICON.HEART]: Icons.HeartIcon,
  [CONTENT_ICON.STAR]: Icons.StarIcon,
  [CONTENT_ICON.TROPHY]: Icons.TrophyIcon,
  [CONTENT_ICON.MONEY]: Icons.MoneyIcon,
  [CONTENT_ICON.CHECK]: Icons.CheckIcon,
  [CONTENT_ICON.INFO]: Icons.InfoIcon,
};
