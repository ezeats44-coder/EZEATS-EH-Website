import {observeEndpoint} from '../server/diagnostics.js';
import {createImportHandler} from '../server/recipes/imports/handler.js';
export default observeEndpoint('owner-recipe-imports',createImportHandler());
