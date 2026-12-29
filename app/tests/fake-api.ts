import type { Page, Route } from "@playwright/test";

type Json = Record<string, unknown>;

/**
 * Answers the app's API requests in the shapes the real API returns. Change the
 * public fields during a test to change what the app is told next.
 */
export class FakeApi {
  settings: Json = { event: "mndu" };

  events: Json[] = [
    { event_code: "testing", short_name: "Testing Event" },
    { event_code: "mndu", short_name: "Lake Superior" },
    { event_code: "ndgf", short_name: "Great Northern" },
  ];

  teams: Record<string, Json[]> = {
    mndu: [
      team(7028, "Binary Battalion"),
      team(2052, "KnightKrawler"),
      team(3130, "The ERRORs"),
    ],
    ndgf: [team(876, "Thunder Robotics")],
  };

  matchTeams: Record<string, { red: string[]; blue: string[] }> = {
    "mndu/12": {
      red: ["7028", "2052", "3130"],
      blue: ["2502", "2846", "4607"],
    },
  };

  /** Stand Forms the API already holds. */
  standForms: Json[] = [];

  /** Bodies of every Stand Form the app tried to send, accepted or not. */
  attemptedStandForms: Json[] = [];

  /** Bodies of the Stand Forms the API has accepted from the app. */
  submittedStandForms: Json[] = [];

  /** How the API treats the next Stand Forms it is sent. */
  standFormSubmission: "accept" | "server-error" | "no-connection" = "accept";

  async install(page: Page) {
    await page.route(
      (url) => url.pathname.startsWith("/api/"),
      (route) => this.handle(route)
    );
  }

  private async handle(route: Route) {
    const request = route.request();
    if (request.headers()["authorization"] !== "Bearer test-token") {
      return route.fulfill({ status: 401, json: { error: "Unauthorized" } });
    }

    const path = new URL(request.url()).pathname.replace("/api/", "");
    const endpoint = `${request.method()} ${path}`;
    const matches = (pattern: RegExp) => pattern.exec(endpoint)?.slice(1);
    let params: string[] | undefined;

    if (matches(/^GET settings\/app$/)) {
      return route.fulfill({ json: this.settings });
    }
    if (matches(/^GET listEvents\/7028\/\d{4}$/)) {
      return route.fulfill({ json: this.events });
    }
    if ((params = matches(/^GET teams\/\d{4}\/(\w+)$/))) {
      return route.fulfill({ json: this.teams[params[0]] ?? [] });
    }
    if ((params = matches(/^GET event\/(\w+)\/match\/(\d+)\/teams$/))) {
      const teams = this.matchTeams[params.join("/")];
      return teams
        ? route.fulfill({ json: teams })
        : route.fulfill({ status: 404, json: { error: "Not found" } });
    }
    if ((params = matches(/^GET forms\/stand\/(\w+)$/))) {
      const [event] = params;
      return route.fulfill({
        json: this.standForms.filter((form) => form.event === event),
      });
    }
    if (matches(/^GET aggregation\/event\/\w+$/)) {
      return route.fulfill({ json: [] });
    }
    if (matches(/^POST form\/stand\/submit$/)) {
      const form = request.postDataJSON();
      this.attemptedStandForms.push(form);
      if (this.standFormSubmission === "no-connection") return route.abort();
      if (this.standFormSubmission === "server-error") {
        return route.fulfill({ status: 500, json: { error: "Broken" } });
      }
      this.submittedStandForms.push(form);
      return route.fulfill({ body: "Submitted Form!" });
    }
    return route.fulfill({ status: 404, json: { error: "Not found" } });
  }
}

function team(teamNumber: number, teamName: string): Json {
  return { teamNumber, teamName, teamLocation: "Duluth, Minnesota", teamRank: 1 };
}
