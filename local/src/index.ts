import { getLogger } from "main/common/Logger";
import { LocalContext } from "main/LocalContext";


const log = getLogger('index');

export class Index {

    constructor() {
    }

    main() {
        const context = LocalContext.getContext();
        context.init();
        const search = new URL(location.href).searchParams;
        const site = search.get('site') as string;

        log.info(`site=${site}`);
        try {
            const url = new URL(site);
        } catch (err) {
            alert("Invalid value for the 'site' parameter. Please provide a valid website URL!");
            return;
        }
        context.browse(site);

    }
}
new Index().main();