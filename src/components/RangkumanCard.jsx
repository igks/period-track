import { Card, CardBody, Row, Col, Badge } from "reactstrap";
import {
  CalendarClock,
  CheckCircle2,
  Target,
  TrendingUp,
  TrendingDown,
  Calendar,
  Repeat,
  Flower2,
  History,
  CalendarCheck,
} from "lucide-react";
import "./SummaryCard.css";

export default function RangkumanCard({
  tanggalPrediksi,
  kategori,
  rataRataAkurasi,
  totalSamples,
  tanggalTerakhir,
  rataRataPeriode,
  siklusTerpendek,
  siklusTerpanjang,
  sebelumOvulasi,
  ovulasi,
  setelahOvulasi,
}) {
  const [startOvilasi, endOvulasi] = ovulasi.split("-");

  return (
    <div>
      <h5 className="text-center fw-bold my-4 text-dark">Rangkuman</h5>

      <Card className="card-hero-rose shadow-sm mb-2 p-3">
        <CardBody className="p-0">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <div>
              <div className="d-flex align-items-center gap-1 text-rose small fw-semibold mb-1">
                <CalendarClock size={18} />
                <span>Tanggal Prediksi</span>
              </div>
              <h4 className="fw-bold text-dark mb-0">{tanggalPrediksi}</h4>
            </div>

            <Badge
              pill
              className="badge-emerald-soft d-inline-flex align-items-center gap-1 px-3 py-2 fw-semibold"
              color="light"
            >
              <CheckCircle2 size={18} />
              {kategori}
            </Badge>
          </div>

          <hr className="border-danger-subtle opacity-50 my-2" />

          <div className="d-flex justify-content-between align-items-center">
            <span className="text-secondary small d-flex align-items-center gap-2">
              <Target size={18} className="text-rose" />
              Rata-rata akurasi
            </span>
            <Badge
              pill
              className="badge-emerald-soft d-inline-flex align-items-center gap-1 px-2 py-1 fw-medium"
              color="light"
            >
              <TrendingUp size={18} />
              {rataRataAkurasi}
            </Badge>
          </div>
        </CardBody>
      </Card>

      <Card className="card-clean shadow-sm bg-white mb-2 p-3">
        <CardBody className="p-0">
          <div className="d-flex align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0 text-dark">Statistik</h6>
            <Badge
              color="light"
              className="text-secondary fw-normal border px-2 py-1"
              pill
            >
              {totalSamples} samples
            </Badge>
          </div>

          <Row className="g-2">
            <Col xs={6}>
              <div className="mini-stat-box p-3 h-100">
                <div className="d-flex align-items-center gap-1 text-secondary small mb-1">
                  <Calendar size={16} className="text-rose" />
                  <span>Tanggal Terakhir</span>
                </div>
                <div className="fw-bold text-dark small">{tanggalTerakhir}</div>
              </div>
            </Col>

            <Col xs={6}>
              <div className="mini-stat-box p-3 h-100">
                <div className="d-flex align-items-center gap-1 text-secondary small mb-1">
                  <Repeat size={16} className="text-rose" />
                  <span>Rata-rata periode</span>
                </div>
                <div className="fw-bold text-dark small">{rataRataPeriode}</div>
              </div>
            </Col>

            <Col xs={6}>
              <div className="mini-stat-box p-3 h-100">
                <div className="d-flex align-items-center gap-1 text-secondary small mb-1">
                  <TrendingDown size={16} className="text-rose" />
                  <span>Siklus terpendek</span>
                </div>
                <div className="fw-bold text-dark small">{siklusTerpendek}</div>
              </div>
            </Col>

            <Col xs={6}>
              <div className="mini-stat-box p-3 h-100">
                <div className="d-flex align-items-center gap-1 text-secondary small mb-1">
                  <TrendingUp size={16} className="text-rose" />
                  <span>Siklus terpanjang</span>
                </div>
                <div className="fw-bold text-dark small">
                  {siklusTerpanjang}
                </div>
              </div>
            </Col>
          </Row>
        </CardBody>
      </Card>

      <Card className="card-clean shadow-sm bg-white p-3">
        <CardBody className="p-0">
          <div className="d-flex align-items-center gap-2 mb-2">
            <Flower2 size={18} className="text-rose" />
            <h6 className="fw-bold mb-0 text-dark">Siklus Normal</h6>
          </div>

          <div className="d-flex flex-column gap-2">
            <div className="d-flex justify-content-between align-items-center px-3 py-2">
              <span className="text-secondary small d-flex align-items-center gap-2">
                <History size={18} />
                Sebelum
              </span>
              <span className="fw-medium text-dark small">
                {sebelumOvulasi}
              </span>
            </div>

            <div className="ovulation-highlight d-flex justify-content-between align-items-center px-3 py-2">
              <div className="d-flex align-items-center gap-2">
                <Flower2 size={18} className="text-rose" />
                <span className="fw-semibold text-dark small">Ovulasi</span>
                <Badge
                  className="badge-rose fw-medium px-2 py-1"
                  color="light"
                  pill
                >
                  Masa Subur
                </Badge>
              </div>
              <div>
                <p className="fw-bold text-rose small p-0 m-0">
                  {startOvilasi}
                </p>
                <p className="fw-bold text-rose small p-0 m-0">{endOvulasi}</p>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center px-3 py-2">
              <span className="text-secondary small d-flex align-items-center gap-2">
                <CalendarCheck size={18} />
                Setelah
              </span>
              <span className="fw-medium text-dark small">
                {setelahOvulasi}
              </span>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
