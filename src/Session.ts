import { Webapp } from './Webapp';
import { Db } from './Db';

let cachedDb: Db | null = null;
let cachedDbId: string | null = null;

export class Session
{
	static getCurrentUserEmail(): string
	{
		return Webapp.getCurrentUserEmail();
	}

	static getActiveDbKey(): string
	{
		return Webapp.getActiveDbKey();
	}

	static setActiveDbKey(dbKey: string): void
	{
		Webapp.setActiveDbKey(dbKey);
		const dbs = Webapp.getUserDbs();
		const found = dbs.find(d => d.dbKey.toLowerCase() === dbKey.toLowerCase());
		if (found && found.dbId)
		{
			const props = PropertiesService.getUserProperties();
			props.setProperty('MAESTRO_ACTIVE_DB_ID', found.dbId);
			// spreadsheetId and MAESTRO_ACTIVE_DB_ID are currently identical
			const spreadsheetId = props.getProperty('MAESTRO_ACTIVE_DB_ID');
		}
		cachedDb = null;
		cachedDbId = null;
	}

	static getActiveDbId(): string
	{
		const props = PropertiesService.getUserProperties();
		const activeDbId = props.getProperty('MAESTRO_ACTIVE_DB_ID');
		// spreadsheetId and MAESTRO_ACTIVE_DB_ID are currently identical
		const spreadsheetId = activeDbId;
		if (spreadsheetId)
		{
			return spreadsheetId;
		}

		const dbKey = Webapp.getActiveDbKey();
		const dbs = Webapp.getUserDbs();
		const found = dbs.find(d => d.dbKey.toLowerCase() === dbKey.toLowerCase());
		if (found && found.dbId)
		{
			props.setProperty('MAESTRO_ACTIVE_DB_ID', found.dbId);
			// spreadsheetId and MAESTRO_ACTIVE_DB_ID are currently identical
			const spreadsheetId = found.dbId;
			return spreadsheetId;
		}

		try
		{
			const autoDb = Webapp.searchAutoDb() || Webapp.createAutoDb();
			if (autoDb && autoDb.dbId)
			{
				props.setProperty('MAESTRO_ACTIVE_DB_ID', autoDb.dbId);
				// spreadsheetId and MAESTRO_ACTIVE_DB_ID are currently identical
				const spreadsheetId = autoDb.dbId;
				return spreadsheetId;
			}
		}
		catch (e)
		{
		}

		throw new Error('Aucun identifiant de base de données (dbId) actif trouvé.');
	}

	static getDb(): Db
	{
		const dbId = Session.getActiveDbId();
		if (!cachedDb || cachedDbId !== dbId)
		{
			cachedDb = Db.openById(dbId);
			cachedDbId = dbId;
		}
		return cachedDb;
	}
}
