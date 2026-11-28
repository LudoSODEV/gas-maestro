export type DbRow = Record<string, any>;

export interface QueryOptions
{
	SELECT: string[];
	FROM: string;
	WHERE?: (row: DbRow) => boolean;
}

class DbTable
{
	readonly sheet: GoogleAppsScript.Spreadsheet.Sheet;
	readonly headerIndex = new Map<string, number>();

	constructor(sheet: GoogleAppsScript.Spreadsheet.Sheet)
	{
		this.sheet = sheet;

		const lastCol = sheet.getLastColumn();
		if (lastCol > 0)
		{
			const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
			headers.forEach((h, i) =>
			{
				this.headerIndex.set(String(h).trim(), i);
			});
		}
	}
}

export class Db
{
	private tables = new Map<string, DbTable>();

	constructor(private ss: GoogleAppsScript.Spreadsheet.Spreadsheet)
	{
	}

	static openById(dbId: string): Db
	{
		const ss = SpreadsheetApp.openById(dbId);
		return new Db(ss);
	}

	getSpreadsheet(): GoogleAppsScript.Spreadsheet.Spreadsheet
	{
		return this.ss;
	}

	private getTable(tableName: string): DbTable
	{
		let table = this.tables.get(tableName);
		if (!table)
		{
			const sheet = this.ss.getSheetByName(tableName);
			if (!sheet)
			{
				throw new Error(`Table "${tableName}" not found`);
			}

			table = new DbTable(sheet);
			this.tables.set(tableName, table);
		}
		return table;
	}

	query(opts: QueryOptions): DbRow[]
	{
		const { sheet, headerIndex } = this.getTable(opts.FROM);

		for (const col of opts.SELECT)
		{
			if (!headerIndex.has(col))
			{
				throw new Error(`Column "${col}" does not exist in "${opts.FROM}"`);
			}
		}

		const lastRow = sheet.getLastRow();
		const lastCol = sheet.getLastColumn();
		if (lastRow <= 1 || lastCol === 0)
		{
			return [];
		}

		const rawRows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

		let currentRaw: unknown[] = [];
		const rowView: DbRow = {};
		headerIndex.forEach((idx, colName) =>
		{
			Object.defineProperty(rowView, colName, {
				get: () => currentRaw[idx],
				enumerable: true,
			});
		});

		const results: DbRow[] = [];

		for (let r = 0; r < rawRows.length; r++)
		{
			currentRaw = rawRows[r];
			if (opts.WHERE && !opts.WHERE(rowView))
			{
				continue;
			}

			const projected: DbRow = {};
			for (const col of opts.SELECT)
			{
				projected[col] = currentRaw[headerIndex.get(col)!];
			}
			results.push(projected);
		}

		return results;
	}
}