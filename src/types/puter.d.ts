interface PuterAI {
    chat(message: string | any[], options?: any): Promise<any>;
}

interface Puter {
    ai: PuterAI;
    print: (msg: any) => void;
}

interface Window {
    puter: Puter;
}
