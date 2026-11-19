import { Router, type Request, type Response } from 'express';

const router: Router = Router();

router.get('/health', (req: Request, res: Response) => {
    res.writeHead(200);
    res.end();
});

export default router;
