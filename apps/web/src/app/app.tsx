import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Input,
  Select,
  SelectItem,
} from '@heroui/react';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <header className="mb-4 flex items-center gap-3">
        <Select label="Symbol" selectedKeys="APPL" className="max-w-[160px]">
          {['AAPL', 'TSLA', 'AMZN'].map((s) => (
            <SelectItem key={s}>{s}</SelectItem>
          ))}
        </Select>
        <Chip color="success" variant="flat">
          Polling
        </Chip>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Live (last 60s)</h2>
            <div className="tabular-nums text-lg">--</div>
          </CardHeader>
          <CardBody>Chart here</CardBody>
        </Card>

        <Card>
          <CardHeader className="text-lg font-semibold">
            Place Action
          </CardHeader>
          <CardBody className="space-y-3">
            <Input type="number" label="Quantity" defaultValue="10" />
            <div className="flex gap-2">
              <Button color="success" className="flex-1">
                Buy (Market)
              </Button>
              <Button color="danger" className="flex-1">
                Sell (Market)
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
