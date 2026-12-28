export type JournalEntry = {
  id: string;
  title: string;
  body: string;
  entry_date: string;
  mountain_id: string | null;
  plan_id: string | null;
  photo_url: string | null;
};

export const JOURNAL_FIELDS = "id,title,body,entry_date,mountain_id,plan_id,photo_url";

export function formatJournalDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
