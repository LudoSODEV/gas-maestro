import { DbManager } from './DbManager';
import { Db } from './Db';
import { Webapp } from './Webapp';
import { AbstractFileSniffer } from './AbstractFileSniffer';
import { AssoConnectFileSniffer } from './AssoConnect/FileSniffer';
import { CollecteFileSniffer } from './collecte-file-sniffer';
import { GenericSpreadsheetFileSniffer } from './generic-spreadsheet-file-sniffer';
import { CsvFileSniffer } from './csv-file-sniffer';
import { ImportManager } from './ImportManager';
import { Session } from './Session';

const Maestro = {
	Db,
	DbManager,
	Webapp,
	ImportManager,
	Session,
	FileSniffers: {
		AbstractFileSniffer,
		AssoConnectFileSniffer,
		CollecteFileSniffer,
		GenericSpreadsheetFileSniffer,
		CsvFileSniffer
	}
};

(globalThis as any).Maestro = Maestro;

function doGet(e: GoogleAppsScript.Events.AppsScriptEvent)
{
	return Webapp.doGet(e);
}

function Maestro_getUserDbs()
{
	return Webapp.getUserDbs();
}

function Maestro_saveUserDbs(dbs: any)
{
	return Webapp.saveUserDbs(dbs);
}

function Maestro_getCurrentUserEmail()
{
	return Webapp.getCurrentUserEmail();
}

function Maestro_listAccessibleDbs()
{
	return Webapp.listAccessibleDbs();
}

function Maestro_searchAutoDb()
{
	return Webapp.searchAutoDb();
}

function Maestro_createAutoDb()
{
	return Webapp.createAutoDb();
}

function Maestro_getDefaultDbInfo()
{
	return Webapp.getDefaultDbInfo();
}

function Maestro_getActiveDbKey()
{
	return Webapp.getActiveDbKey();
}

function Maestro_setActiveDbKey(dbKey: string)
{
	return Webapp.setActiveDbKey(dbKey);
}

function Maestro_trashDb(dbId: string)
{
	return Webapp.trashDb(dbId);
}

function Maestro_stageImportFiles(files: any)
{
	return ImportManager.stageFiles(files);
}

function Maestro_listStagedImports()
{
	return ImportManager.listStagedImports();
}

function Maestro_executeImportAction(fileId: string, actionType: string, targetDbId?: string)
{
	return ImportManager.executeImportAction(fileId, actionType, targetDbId);
}

function Maestro_discardImportFile(fileId: string)
{
	return ImportManager.discardImportFile(fileId);
}

function Maestro_getUserProperties()
{
	return Webapp.getUserProperties();
}

function Maestro_setUserProperty(key: string, value: string)
{
	return Webapp.setUserProperty(key, value);
}

function Maestro_deleteProperty(key: string)
{
	return Webapp.deleteProperty(key);
}

// Expose entry points to globalThis for Google Apps Script execution
(globalThis as any).doGet = doGet;
(globalThis as any).Maestro_getUserDbs = Maestro_getUserDbs;
(globalThis as any).Maestro_saveUserDbs = Maestro_saveUserDbs;
(globalThis as any).Maestro_getCurrentUserEmail = Maestro_getCurrentUserEmail;
(globalThis as any).Maestro_listAccessibleDbs = Maestro_listAccessibleDbs;
(globalThis as any).Maestro_searchAutoDb = Maestro_searchAutoDb;
(globalThis as any).Maestro_createAutoDb = Maestro_createAutoDb;
(globalThis as any).Maestro_getActiveDbKey = Maestro_getActiveDbKey;
(globalThis as any).Maestro_setActiveDbKey = Maestro_setActiveDbKey;
(globalThis as any).Maestro_trashDb = Maestro_trashDb;
(globalThis as any).Maestro_stageImportFiles = Maestro_stageImportFiles;
(globalThis as any).Maestro_listStagedImports = Maestro_listStagedImports;
(globalThis as any).Maestro_executeImportAction = Maestro_executeImportAction;
(globalThis as any).Maestro_discardImportFile = Maestro_discardImportFile;
(globalThis as any).Maestro_getUserProperties = Maestro_getUserProperties;
(globalThis as any).Maestro_setUserProperty = Maestro_setUserProperty;
(globalThis as any).Maestro_deleteProperty = Maestro_deleteProperty;
