// 2026-27 College Football Playoff field (12 teams), compiled from news coverage as of Dec 16, 2026.
// Edit freely: everything on the phones and the big screen reads from this file.

export type Team = {
  id: number; // seed
  name: string;
  short: string;
  record: string;
  conf: string;
  color: string;
  coach: string;
  qb: string;
  xfactor: { name: string; pos: string; line: string };
  spOdds: number; // SP+ title odds, percent
  stats: string[];
  caseFor: string[];
  concern: string;
};

export const TEAMS: Team[] = [
  {
    id: 1, name: "Georgia", short: "UGA", record: "12-1", conf: "SEC champion", color: "#C8102E",
    coach: "Kirby Smart", qb: "Gunner Stockton",
    xfactor: { name: "Talyn Taylor", pos: "WR", line: "39 catches, 671 yds, 7 TD" },
    spOdds: 47.4,
    stats: [
      "Beat Texas 34-17 in the SEC title game",
      "1.04 points allowed per drive, top 4 nationally",
      "RBs Phillips Jr. and Frazier average 6.3 yards per carry",
      "Best Total QBR of any QB in the field",
      "Converts only 25.9% on 3rd and 7+ (53rd)",
    ],
    caseFor: [
      "Top-15 offense by EPA per play and a top-4 defense per drive. The consensus number one for a reason.",
      "No clear weakness. Strong on both sides of the ball, great field position, and the best QB numbers in the bracket.",
    ],
    concern: "Third and long, and the program has never won a game in the 12-team format.",
  },
  {
    id: 2, name: "Utah", short: "UTAH", record: "13-0", conf: "Big 12 champion", color: "#CC0000",
    coach: "Morgan Scalley", qb: "Devon Dampier",
    xfactor: { name: "Wayshawn Parker", pos: "RB", line: "802 rush yds, 9 rush TD, 6 rec TD" },
    spOdds: 9.8,
    stats: [
      "Only unbeaten team in the field",
      "Beat BYU, Houston, and won at Arizona",
      "Offensive success rate 47.7% (21st), defensive 35.9% (13th)",
      "Beat Texas Tech by one point for the Big 12 title",
      "1.87 points allowed per drive since Oct. 1",
    ],
    caseFor: [
      "13-0 and a late comeback to win the Big 12. Perfect record, proven resilience.",
      "Wins close games and is efficient on both sides of the ball.",
    ],
    concern: "Secondary gives up 30+ yard completions and the offensive line has looked suspect.",
  },
  {
    id: 3, name: "Notre Dame", short: "ND", record: "11-1", conf: "Independent", color: "#0C2340",
    coach: "Marcus Freeman", qb: "CJ Carr",
    xfactor: { name: "Jordan Faison", pos: "WR", line: "62 catches, 836 yds, 8 TD" },
    spOdds: 11.3,
    stats: [
      "+18 turnover margin, best in the nation",
      "1.3% sack rate allowed, best in the nation",
      "14 INT and 11 fumble recoveries, 97 points off turnovers",
      "Holds opponents to 3.0 yards per carry",
      "Beat Miami, lost at BYU",
    ],
    caseFor: [
      "Ball security and takeaways are driving the numbers. Beat Miami, and only loss was at BYU.",
      "Elite offensive line play, a run defense nobody can crack, and a top-3 SP+ rating.",
    ],
    concern: "Run game disappeared in the biggest games (3.5 yards per carry vs BYU and Miami) and the schedule had few real tests.",
  },
  {
    id: 4, name: "Wake Forest", short: "WAKE", record: "12-1", conf: "ACC champion", color: "#9E7E38",
    coach: "Jake Dickert", qb: "Gio Lopez",
    xfactor: { name: "Gio Lopez", pos: "QB", line: "Heisman finalist" },
    spOdds: 11.1,
    stats: [
      "Best offense in the nation: 3.75 points per drive",
      "7.3 yards per play",
      "Beat Miami in the ACC title game after an earlier loss to them",
      "Opponents complete 71% of passes against them",
      "Best season in program history",
    ],
    caseFor: [
      "Leads the nation in points per drive and yards per play. Won big in the ACC title game.",
      "Explosive offense and a Heisman finalist at QB. Does more with less than anyone.",
    ],
    concern: "Defense gives up yards and completions, and the team is among the most penalized in the country.",
  },
  {
    id: 5, name: "Texas", short: "TEX", record: "10-3", conf: "SEC", color: "#BF5700",
    coach: "Steve Sarkisian", qb: "Arch Manning",
    xfactor: { name: "Colin Simmons", pos: "EDGE", line: "10.5 sacks, 16 TFL in nine games" },
    spOdds: 3.7,
    stats: [
      "Held Georgia to 5.8 yards per play in the SEC title game (lost 34-17)",
      "20 turnovers, 121st nationally",
      "32.2% three-and-out rate",
      "Hosts Boise State in round one",
    ],
    caseFor: [
      "Defense is the product: held Georgia to 2.3 points per drive in the SEC title game.",
      "Blue-chip talent everywhere, an elite edge rusher, and Arch Manning's upside.",
    ],
    concern: "Turnovers, inconsistent QB play, and a skill group that has not delivered.",
  },
  {
    id: 6, name: "Tennessee", short: "TENN", record: "10-2", conf: "SEC", color: "#FF8200",
    coach: "Josh Heupel", qb: "George MacIntyre",
    xfactor: { name: "DeSean Bishop", pos: "RB", line: "1,215 rush yds, 13 TD" },
    spOdds: 4.4,
    stats: [
      "1st nationally: 1.03 points allowed per drive",
      "Defense coordinated by Jim Knowles",
      "Run game built around DeSean Bishop",
      "Hosts Iowa in round one",
    ],
    caseFor: [
      "The best defense in the country by points allowed per drive, plus a 1,200-yard back.",
      "Elite defense and a physical run game that shortens the game.",
    ],
    concern: "Quarterback play is not title-level. If they fall behind, there is no plan B.",
  },
  {
    id: 7, name: "Miami", short: "MIA", record: "11-2", conf: "ACC", color: "#F47321",
    coach: "Mario Cristobal", qb: "Darian Mensah",
    xfactor: { name: "Malachi Toney", pos: "WR", line: "89 catches, 1,179 yds, 13 TD in nine games" },
    spOdds: 5.4,
    stats: [
      "1st nationally in passing success rate and completion rate",
      "Lost the ACC title game to Wake Forest",
      "Lost at Notre Dame",
      "2.37 points allowed per drive since Week 10",
    ],
    caseFor: [
      "The best passing game in the playoff. Mensah to Toney is a cheat code.",
      "Elite pass efficiency and a home game in round one.",
    ],
    concern: "Not enough defensive havoc and a leaky defense down the stretch.",
  },
  {
    id: 8, name: "BYU", short: "BYU", record: "10-2", conf: "Big 12", color: "#002E5D",
    coach: "Kalani Sitake", qb: "Bear Bachmeier",
    xfactor: { name: "LJ Martin", pos: "RB", line: "6.6 yards per carry" },
    spOdds: 1.4,
    stats: [
      "Beat Notre Dame, lost to Utah",
      "Hosts defending champ Indiana in Provo",
      "First CFP appearance in program history",
      "Worst third-down defense in the CFP field",
      "Bachmeier: 41.3% completions under pressure over last 7 games",
    ],
    caseFor: [
      "Beat Notre Dame and earned a home playoff game against the reigning national champs.",
      "A physical, well-built roster, a strong QB, and a crowd in Provo.",
    ],
    concern: "Third-down defense is the worst in the field and the QB struggles when pressured.",
  },
  {
    id: 9, name: "Indiana", short: "IND", record: "11-2", conf: "Big Ten champion", color: "#990000",
    coach: "Curt Cignetti", qb: "Josh Hoover",
    xfactor: { name: "Nick Marsh", pos: "WR", line: "49 catches, 858 yds, 10 TD" },
    spOdds: 2.2,
    stats: [
      "Reigning national champions (beat Miami 27-21)",
      "Defense ranks 2nd in SP+",
      "Beat UCLA for the Big Ten title",
      "Hoover left the Big Ten title game hurt",
    ],
    caseFor: [
      "Defending national champs and a Big Ten title. Proven at the highest level.",
      "A top-two defense with a strong pass rush and secondary, and Cignetti.",
    ],
    concern: "The offense has been unsteady and the QB is banged up.",
  },
  {
    id: 10, name: "Texas Tech", short: "TTU", record: "11-2", conf: "Big 12", color: "#B50F0F",
    coach: "Joey McGuire", qb: "Thomas Castellanos",
    xfactor: { name: "AJ Holmes Jr.", pos: "DT", line: "12 sacks, 14 TFL" },
    spOdds: 1.6,
    stats: [
      "About 40 points per game with Castellanos at QB",
      "Led Utah 33-14 in the Big 12 title game, lost by one point",
      "80th in third-down offense",
      "114th in red zone TD rate",
    ],
    caseFor: [
      "Averaging about 40 points per game since the QB change. Momentum is real.",
      "A disruptive interior defender and a high-scoring offense.",
    ],
    concern: "Third downs and the red zone, plus a habit of giving up big plays.",
  },
  {
    id: 11, name: "Iowa", short: "IOWA", record: "10-2", conf: "Big Ten", color: "#CFA700",
    coach: "Kirk Ferentz", qb: "Hank Brown",
    xfactor: { name: "Xavier Williams", pos: "RB", line: "4 TD, most among Iowa backs" },
    spOdds: 1.4,
    stats: [
      "Nation's top scoring defense: 11.8 points allowed per game",
      "Only 4 rushing TDs allowed all season",
      "First playoff berth in program history",
      "2nd nationally in yards allowed per carry",
    ],
    caseFor: [
      "The best scoring defense in the country, and its first ever playoff trip.",
      "Elite red zone defense and the lowest-variance game plan in the field.",
    ],
    concern: "Low ceiling. The offense rarely scores enough against top teams.",
  },
  {
    id: 12, name: "Boise State", short: "BSU", record: "11-2", conf: "Pac-12 champion", color: "#0033A0",
    coach: "Spencer Danielson", qb: "Maddux Madsen",
    xfactor: { name: "Dylan Riley", pos: "RB", line: "1,511 rush yds, 14 TD, 353 rec yds" },
    spOdds: 0.3,
    stats: [
      "Madsen has an 80.6 QBR, 10th nationally",
      "7th in offensive SP+",
      "Allows 35 PPG against top-20 offenses",
      "Lost to San Diego State and Oregon",
    ],
    caseFor: [
      "Pac-12 champs with the 7th best offense by SP+ and a 1,500-yard back.",
      "Deep, productive offense and a poised QB. Nothing to lose.",
    ],
    concern: "Defense gives up big plays and points against good offenses.",
  },
];

export const TEAM_BY_ID: Record<number, Team> = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
