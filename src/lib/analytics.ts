import { track as trackVercelEvent } from "@vercel/analytics";

import type { ProjectRecord } from "@/content/projects";
import { initializeSiteWebVitals, type SiteWebVital } from "@/lib/web-vitals";

declare global {
  interface Window {
    hj?: (...args: unknown[]) => void;
    _hjSettings?: {
      hjid: number;
      hjsv: number;
    };
  }
}

const GA_MEASUREMENT_ID = "G-ESGDVFXLGZ";
const HOTJAR_SITE_ID = 6410191;
const HOTJAR_VERSION = 6;
const PRODUCTION_ANALYTICS_HOSTS = new Set(["www.belizekids.org"]);
const ANALYTICS_DEBUG_QUERY_PARAM = "ga_debug";
const ANALYTICS_DEBUG_STORAGE_KEY = "belizekids_ga_debug";
const EXCEPTION_DESCRIPTION_LIMIT = 120;
const WEB_VITAL_DEBUG_LIMIT = 100;

const ATTRIBUTION_QUERY_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "utm_source_platform",
  "utm_creative_format",
  "utm_marketing_tactic",
  "gclid",
  "gbraid",
  "wbraid",
  "dclid",
  "gclsrc",
  "fbclid",
  "msclkid",
  "ttclid",
  "twclid",
  "li_fat_id",
  "mc_cid",
  "mc_eid",
]);

let analyticsInitialized = false;
let lastPageLocation: string | undefined;
let isNotFoundPage = false;
let lastExceptionSignature: string | undefined;

export const shouldCollectAnalytics = () => {
  if (typeof window === "undefined") {
    return false;
  }

  return PRODUCTION_ANALYTICS_HOSTS.has(window.location.hostname);
};

type EventPropertyValue = string | number | boolean | null | undefined;
type AnalyticsPrimitive = string | number | boolean;

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  index?: number;
}

type AnalyticsParameterValue =
  | EventPropertyValue
  | AnalyticsPrimitive[]
  | AnalyticsItem[];

type AnalyticsParameters = Record<string, AnalyticsParameterValue>;

type WebVitalMetric = SiteWebVital;

const sanitizeGoogleParameters = (parameters?: AnalyticsParameters) => {
  if (!parameters) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(parameters).filter(
      ([, value]) => value !== undefined && value !== null,
    ),
  );
};

const sanitizeVercelProperties = (parameters?: AnalyticsParameters) => {
  if (!parameters) {
    return undefined;
  }

  const properties = Object.entries(parameters).reduce<
    Record<string, AnalyticsPrimitive>
  >((accumulator, [key, value]) => {
    if (value === undefined || value === null) {
      return accumulator;
    }

    if (Array.isArray(value)) {
      accumulator[key] = JSON.stringify(value);
      return accumulator;
    }

    accumulator[key] = value;
    return accumulator;
  }, {});

  return Object.keys(properties).length > 0 ? properties : undefined;
};

const getCurrentPath = () => {
  if (typeof window === "undefined") {
    return "/";
  }

  return window.location.pathname;
};

const sanitizeAnalyticsPath = (path: string) => {
  try {
    return new URL(path || "/", "https://www.belizekids.org").pathname;
  } catch {
    return "/";
  }
};

const sanitizeReferrer = (referrer: string) => {
  try {
    const url = new URL(referrer);
    return `${url.origin}${url.pathname}`;
  } catch {
    return undefined;
  }
};

const truncateAnalyticsValue = (value: string, limit: number) => {
  const normalized = value.replace(/\s+/g, " ").trim();

  if (normalized.length <= limit) {
    return normalized;
  }

  return `${normalized.slice(0, limit - 1)}…`;
};

const resolvePageType = (path: string) => {
  const pathname = path.split("?")[0];

  if (isNotFoundPage) {
    return "not_found";
  }

  if (pathname === "/") {
    return "home";
  }

  if (pathname === "/projects") {
    return "projects_index";
  }

  if (pathname.startsWith("/projects/")) {
    return "project_detail";
  }

  if (pathname === "/doctors") {
    return "doctor_availability";
  }

  if (pathname === "/monthly-investment") {
    return "monthly_investment";
  }

  if (pathname === "/leadership") {
    return "leadership";
  }

  if (pathname === "/privacy") {
    return "privacy";
  }

  if (pathname === "/terms") {
    return "terms";
  }

  return "other";
};

const persistAnalyticsDebugFlag = () => {
  if (typeof window === "undefined") {
    return;
  }

  const searchParams = new URLSearchParams(window.location.search);

  if (searchParams.get(ANALYTICS_DEBUG_QUERY_PARAM) === "1") {
    try { window.sessionStorage.setItem(ANALYTICS_DEBUG_STORAGE_KEY, "1"); } catch { /* Storage can be blocked; tracking must stay optional. */ }
  }
};

const isAnalyticsDebugEnabled = () => {
  if (typeof window === "undefined") {
    return false;
  }

  persistAnalyticsDebugFlag();

  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get(ANALYTICS_DEBUG_QUERY_PARAM) === "1") {
    return true;
  }

  try {
    return window.sessionStorage.getItem(ANALYTICS_DEBUG_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const getDebugParameters = () =>
  isAnalyticsDebugEnabled() ? { debug_mode: true } : {};

const sanitizeSearchParams = (search: string) => {
  const incoming = new URLSearchParams(search.startsWith("?") ? search : search ? `?${search}` : "");
  const kept = new URLSearchParams();

  incoming.forEach((value, key) => {
    if (ATTRIBUTION_QUERY_PARAMS.has(key.toLowerCase()) && value) {
      kept.set(key, value);
    }
  });

  const serialized = kept.toString();
  return serialized ? `?${serialized}` : "";
};

const buildPageLocation = (path: string, search = "") => {
  if (typeof window === "undefined") {
    return path;
  }

  return `${window.location.origin}${sanitizeAnalyticsPath(path)}${sanitizeSearchParams(search)}`;
};

const getLandingSection = () => {
  if (typeof window === "undefined") {
    return undefined;
  }

  const section = window.location.hash.replace(/^#/, "").trim();
  return section || undefined;
};

const getPageContext = (path = getCurrentPath()) => ({
  page_path: sanitizeAnalyticsPath(path),
  page_type: resolvePageType(sanitizeAnalyticsPath(path)),
  page_title: typeof document === "undefined" ? undefined : document.title,
  page_location:
    typeof window === "undefined"
      ? sanitizeAnalyticsPath(path)
      : buildPageLocation(path, window.location.search),
});

const sendGoogleEvent = (name: string, parameters?: AnalyticsParameters) => {
  if (typeof window === "undefined" || !shouldCollectAnalytics() || !window.gtag) {
    return;
  }

  window.gtag("event", name, {
    send_to: GA_MEASUREMENT_ID,
    ...sanitizeGoogleParameters(parameters),
    ...getDebugParameters(),
  });
};

const syncGooglePageContext = ({
  pageLocation,
  pagePath,
  pageTitle,
  pageType,
}: {
  pageLocation: string;
  pagePath: string;
  pageTitle: string;
  pageType: string;
}) => {
  if (typeof window === "undefined" || !shouldCollectAnalytics() || !window.gtag) {
    return;
  }

  window.gtag("set", {
    page_location: pageLocation,
    page_path: pagePath,
    page_title: pageTitle,
  });

  window.gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
    update: true,
    page_location: pageLocation,
    page_path: pagePath,
    page_title: pageTitle,
    content_group: pageType,
    ...getDebugParameters(),
  });
};

const sendAnalyticsEvent = (name: string, parameters?: AnalyticsParameters) => {
  if (typeof window === "undefined" || !shouldCollectAnalytics()) {
    return;
  }

  sendGoogleEvent(name, parameters);
  const vercelProperties = sanitizeVercelProperties(parameters);

  if (vercelProperties) {
    trackVercelEvent(name, vercelProperties);
    return;
  }

  trackVercelEvent(name);
};

const buildProjectItem = (
  project: ProjectRecord,
  index?: number,
): AnalyticsItem => ({
  item_id: project.slug,
  item_name: project.title,
  item_category: project.category,
  ...(index !== undefined ? { index } : {}),
});

const injectScript = ({
  id,
  src,
}: {
  id: string;
  src: string;
}) => {
  if (document.getElementById(id)) {
    return;
  }

  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
};

const runWhenIdle = (callback: () => void) => {
  const schedule = () => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (
        idleCallback: () => void,
        options?: { timeout: number },
      ) => number;
    };

    if (typeof idleWindow.requestIdleCallback === "function") {
      idleWindow.requestIdleCallback(callback, { timeout: 2_000 });
      return;
    }

    window.setTimeout(callback, 1_200);
  };

  if (document.readyState === "complete") {
    schedule();
    return;
  }

  window.addEventListener("load", schedule, { once: true });
};

const initializeHotjar = () => {
  if (window.hj) {
    return;
  }

  window.hj = (...args) => {
    const queueKey = "q" as const;
    const hotjar = window.hj as typeof window.hj & { q?: unknown[][] };
    hotjar[queueKey] = hotjar[queueKey] || [];
    hotjar[queueKey]?.push(args);
  };
  window._hjSettings = { hjid: HOTJAR_SITE_ID, hjsv: HOTJAR_VERSION };

  injectScript({
    id: "hotjar-script",
    src: `https://static.hotjar.com/c/hotjar-${HOTJAR_SITE_ID}.js?sv=${HOTJAR_VERSION}`,
  });
};

const resolveWebVitalDebugTarget = (metric: WebVitalMetric) => {
  if (!metric.attribution || typeof metric.attribution !== "object") {
    return undefined;
  }

  const attribution = metric.attribution as Record<string, unknown>;
  const target = [attribution.largestShiftTarget, attribution.element, attribution.eventTarget].find(
    (value): value is string => typeof value === "string" && value.length > 0,
  );

  return target ? truncateAnalyticsValue(target, WEB_VITAL_DEBUG_LIMIT) : undefined;
};

const initializeWebVitals = () => {
  initializeSiteWebVitals(trackWebVital);
};

const initializeErrorTracking = () => {
  window.addEventListener("error", (event) => {
    const description = truncateAnalyticsValue(
      event.message || "script_error",
      EXCEPTION_DESCRIPTION_LIMIT,
    );
    trackException(description, true);
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason =
      event.reason instanceof Error
        ? event.reason.message
        : typeof event.reason === "string"
          ? event.reason
          : "unhandled_promise_rejection";

    trackException(
      truncateAnalyticsValue(reason, EXCEPTION_DESCRIPTION_LIMIT),
      false,
    );
  });
};

export const markPageNotFound = (isNotFound: boolean) => {
  isNotFoundPage = isNotFound;
};

export const initializeAnalytics = () => {
  if (analyticsInitialized || typeof window === "undefined" || !shouldCollectAnalytics()) {
    return;
  }

  analyticsInitialized = true;
  persistAnalyticsDebugFlag();
  initializeWebVitals();
  initializeErrorTracking();

  runWhenIdle(() => {
    initializeHotjar();
  });
};

export const trackPageView = (path: string, search = "") => {
  if (typeof window === "undefined" || !shouldCollectAnalytics()) {
    return;
  }

  const pagePath = sanitizeAnalyticsPath(path || getCurrentPath());
  const pageLocation = buildPageLocation(pagePath, search || window.location.search);
  const pageType = resolvePageType(pagePath);
  const pageTitle = document.title;
  const pageReferrer =
    lastPageLocation ?? (document.referrer ? sanitizeReferrer(document.referrer) : undefined);
  const landingSection = getLandingSection();

  syncGooglePageContext({
    pageLocation,
    pagePath,
    pageTitle,
    pageType,
  });

  sendGoogleEvent("page_view", {
    page_location: pageLocation,
    page_path: pagePath,
    page_title: pageTitle,
    page_type: pageType,
    content_group: pageType,
    page_referrer: pageReferrer,
    landing_section: landingSection,
  });

  if (pageType === "not_found") {
    sendAnalyticsEvent("page_not_found", {
      page_location: pageLocation,
      page_path: pagePath,
      page_title: pageTitle,
      page_type: pageType,
      page_referrer: pageReferrer,
    });
  }

  lastPageLocation = pageLocation;
};

export const trackWebVital = (metric: WebVitalMetric) => {
  const isCls = metric.name === "CLS";
  const value = isCls ? Math.round(metric.delta * 1_000) : Math.round(metric.delta);

  sendGoogleEvent(metric.name, {
    ...getPageContext(),
    value,
    metric_id: metric.id,
    metric_value: Number(metric.value.toFixed(isCls ? 4 : 0)),
    metric_delta: Number(metric.delta.toFixed(isCls ? 4 : 0)),
    metric_rating: metric.rating,
    metric_navigation_type: metric.navigationType,
    debug_target: resolveWebVitalDebugTarget(metric),
  });
};

export const trackException = (description: string, fatal: boolean) => {
  const signature = `${fatal ? "fatal" : "nonfatal"}:${description}`;

  if (signature === lastExceptionSignature) {
    return;
  }

  lastExceptionSignature = signature;

  sendGoogleEvent("exception", {
    ...getPageContext(),
    description,
    fatal,
  });
};

export const trackInvestmentClick = (
  location: string,
  target: string,
  extraParameters?: AnalyticsParameters,
) => {
  sendAnalyticsEvent("monthly_investment_intent", {
    ...getPageContext(),
    cta_location: location,
    cta_target: target,
    ...extraParameters,
  });
};

export const trackDoctorAppointmentClick = (
  location: string,
  target: string,
  extraParameters?: AnalyticsParameters,
) => {
  sendAnalyticsEvent("doctor_appointment_intent", {
    ...getPageContext(),
    cta_location: location,
    cta_target: target,
    ...extraParameters,
  });
};

export const trackDonateClick = (
  location: string,
  target: string,
  extraParameters?: AnalyticsParameters,
) => {
  sendAnalyticsEvent("donation_intent", {
    ...getPageContext(),
    cta_location: location,
    cta_target: target,
    ...extraParameters,
  });
};

export const trackContactClick = (
  location: string,
  target: string,
  extraParameters?: AnalyticsParameters,
) => {
  sendAnalyticsEvent("contact_intent", {
    ...getPageContext(),
    cta_location: location,
    cta_target: target,
    ...extraParameters,
  });
};

export const trackContactFormReady = (source: string, form: string) => {
  sendAnalyticsEvent("contact_form_ready", {
    ...getPageContext(),
    lead_source: source,
    form_id: form,
  });
};

export const trackContactFormStarted = (source: string, form: string) => {
  sendAnalyticsEvent("contact_form_start", {
    ...getPageContext(),
    lead_source: source,
    form_id: form,
  });
};

export const trackContactFormSubmitted = (source: string, form: string) => {
  const parameters = {
    ...getPageContext(),
    lead_source: source,
    form_id: form,
    lead_type: "contact",
  } satisfies AnalyticsParameters;

  sendAnalyticsEvent("contact_form_submit", parameters);
  sendAnalyticsEvent("generate_lead", parameters);
};

export const trackMembershipFormStarted = () => {
  sendAnalyticsEvent("membership_form_start", {
    ...getPageContext(), lead_source: "monthly_investment", form_id: "membership", lead_type: "membership_interest",
  });
};

export const trackMembershipFormSubmitted = () => {
  const parameters = {
    ...getPageContext(), lead_source: "monthly_investment", form_id: "membership", lead_type: "membership_interest",
  } satisfies AnalyticsParameters;
  sendAnalyticsEvent("membership_form_submit", parameters);
  sendAnalyticsEvent("generate_lead", parameters);
};

export const trackAppointmentConfirmed = (doctor: string, service: string) => {
  const parameters = {
    ...getPageContext(),
    doctor_name: doctor,
    service_name: service,
    lead_type: "doctor_appointment",
    lead_source: "doctor_booking",
  } satisfies AnalyticsParameters;

  sendAnalyticsEvent("doctor_appointment_confirmed", parameters);
  sendAnalyticsEvent("generate_lead", parameters);
};

export const trackFormLinkClick = (source: string, form: string) => {
  sendAnalyticsEvent("contact_form_link_click", {
    ...getPageContext(),
    lead_source: source,
    form_id: form,
  });
};

export const trackSocialClick = (network: string, location: string) => {
  sendAnalyticsEvent("social_click", {
    ...getPageContext(),
    social_network: network,
    social_location: location,
  });
};

export const trackMapOpen = (location: string, target: string) => {
  sendAnalyticsEvent("map_open", {
    ...getPageContext(),
    map_location: location,
    map_target: target,
  });
};

export const trackProjectListView = (
  projectList: ProjectRecord[],
  {
    listId,
    listName,
    source,
    pageNumber,
    viewMode,
    projectFilter,
  }: {
    listId: string;
    listName: string;
    source: string;
    pageNumber?: number;
    viewMode?: "grid" | "list";
    projectFilter?: string;
  },
) => {
  if (projectList.length === 0) {
    return;
  }

  sendAnalyticsEvent("view_item_list", {
    ...getPageContext(),
    item_list_id: listId,
    item_list_name: listName,
    source,
    page_number: pageNumber,
    view_mode: viewMode,
    project_filter: projectFilter,
    items: projectList.map((project, index) => buildProjectItem(project, index + 1)),
  });
};

export const trackProjectSelect = (
  project: ProjectRecord,
  {
    listId,
    listName,
    source,
    index,
  }: {
    listId: string;
    listName: string;
    source: string;
    index: number;
  },
) => {
  sendAnalyticsEvent("select_item", {
    ...getPageContext(),
    item_list_id: listId,
    item_list_name: listName,
    source,
    items: [buildProjectItem(project, index)],
  });
};

export const trackProjectView = (project: ProjectRecord) => {
  sendAnalyticsEvent("view_item", {
    ...getPageContext(),
    project_slug: project.slug,
    project_category: project.category,
    items: [buildProjectItem(project, 1)],
  });
};

export const trackProjectFilterChange = (
  selectedFilter: string,
  resultCount: number,
) => {
  sendAnalyticsEvent("project_filter_change", {
    ...getPageContext(),
    selected_filter: selectedFilter,
    result_count: resultCount,
  });
};

export const trackProjectViewModeChange = (
  viewMode: "grid" | "list",
  selectedFilter: string,
) => {
  sendAnalyticsEvent("project_view_mode_change", {
    ...getPageContext(),
    view_mode: viewMode,
    selected_filter: selectedFilter,
  });
};

export const trackProjectPagination = (
  pageNumber: number,
  totalPages: number,
  selectedFilter: string,
) => {
  sendAnalyticsEvent("project_pagination", {
    ...getPageContext(),
    page_number: pageNumber,
    total_pages: totalPages,
    selected_filter: selectedFilter,
  });
};

export const trackProjectReferenceClick = (
  project: ProjectRecord,
  referenceUrl: string,
  index: number,
) => {
  const referenceHost = (() => {
    try {
      return new URL(referenceUrl).hostname;
    } catch {
      return "unknown";
    }
  })();

  sendAnalyticsEvent("project_reference_click", {
    ...getPageContext(),
    project_slug: project.slug,
    project_category: project.category,
    reference_host: referenceHost,
    reference_index: index,
  });
};

export const trackScrollDepth = (percentScrolled: number, path?: string) => {
  const pagePath = path ?? getCurrentPath();

  sendAnalyticsEvent("scroll_depth", {
    ...getPageContext(pagePath),
    percent_scrolled: percentScrolled,
  });
};

export const trackSectionView = (sectionName: string, path?: string) => {
  const pagePath = path ?? getCurrentPath();

  sendAnalyticsEvent("section_view", {
    ...getPageContext(pagePath),
    section_name: sectionName,
  });
};
