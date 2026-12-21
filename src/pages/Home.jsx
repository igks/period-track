import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Link, Navigate } from "react-router-dom";
import {
  Alert,
  Card,
  CardBody,
  CardTitle,
  Col,
  Container,
  Row,
} from "reactstrap";
import { AddLogModal } from "../components/AddLogModal";
import { Loader } from "../components/Loader";
import { Space } from "../components/Space";
import { useLog } from "../states/logState";
import { useUser } from "../states/userState";
import RangkumanCard from "./../components/RangkumanCard";
import { summarize } from "./../utils/summarize";
import { api } from "../services/api";

export const Home = () => {
  const {
    sortedData,
    setSortedData,
    setTable,
    fetchPeriods,
    addPeriod,
    resetLog,
  } = useLog((state) => state);
  const { user, resetUser } = useUser((state) => ({
    user: state.user,
    resetUser: state.resetUser,
  }));

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const loadRecord = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPeriods();
      const list = Array.isArray(res) ? res : [];
      const sortedRecord = [...list].sort((a, b) => b.index - a.index);
      setSortedData(sortedRecord);
      const result = summarize(sortedRecord);
      setData(result);
      setTable(result ? result.table : []);
    } catch (e) {
      setSortedData([]);
      setData(null);
      setTable([]);
      if (e?.status === 401) {
        resetUser();
        return;
      }
      setError(
        e?.status
          ? `Gagal memuat data (HTTP ${e.status}).`
          : "Gagal memuat data.",
      );
    } finally {
      setLoading(false);
    }
  };

  const updateDateHandler = async (date) => {
    if (!date) return;
    if (!confirm("Apakah yakin ingin menambah data?")) return;
    await addPeriod(date);
    await loadRecord();
  };

  const handleLogout = async () => {
    await api.logout();
    resetUser();
    resetLog();
  };

  useEffect(() => {
    if (!user) return;
    loadRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (loading) return <Loader />;

  const formatDate = (iso) => dayjs(iso).format("DD MMM YYYY");
  const lastTable = data.table[data.table.length - 1];
  const accuracyText =
    data.accuracyAve?.toString().charAt(0) === "-"
      ? `Maju ${data.accuracyAve.toString().charAt(1)} hari`
      : `Mundur ${data.accuracyAve.toString().charAt(0)} hari`;

  return (
    <Container fluid>
      <Row>
        <Col
          md={{
            offset: 3,
            size: 6,
          }}
          sm="12"
        >
          {error ? (
            <Alert color="danger">{error}</Alert>
          ) : data ? (
            <RangkumanCard
              tanggalPrediksi={formatDate(lastTable.prediction)}
              kategori={data.category}
              rataRataAkurasi={accuracyText}
              totalSamples={data.table.length}
              tanggalTerakhir={formatDate(lastTable.after)}
              rataRataPeriode={`${data.periodAve} hari`}
              siklusTerpendek={`${data.minPeriod} hari`}
              siklusTerpanjang={`${data.maxPeriod} hari`}
              sebelumOvulasi={data.normal.before}
              ovulasi={data.normal.ovulation}
              setelahOvulasi={data.normal.after}
            />
          ) : sortedData.length > 0 ? (
            <Card style={{ width: "18rem", padding: "5px" }}>
              <CardBody>
                <CardTitle tag="h5">Rangkuman</CardTitle>
                <hr />
                <p className="mb-2">
                  Data terakhir:{" "}
                  {dayjs(sortedData[0].date).format("DD MMM YYYY")}
                </p>
                <p className="text-muted mb-0">
                  Butuh minimal 2 data untuk menghitung ringkasan siklus.
                </p>
              </CardBody>
            </Card>
          ) : (
            <p className="text-center mt-3">
              No data available{user?.email ? ` untuk ${user.email}` : ""}
            </p>
          )}
        </Col>
      </Row>

      <AddLogModal
        isOpen={isOpenModal}
        toggleModal={() => setIsOpenModal(!isOpenModal)}
        onSave={(date) => updateDateHandler(date)}
      />
      <Space height={20} />
      <div className="d-flex justify-content-around w-100">
        <Link to="#" onClick={() => setIsOpenModal(true)}>
          Catat Tanggal
        </Link>
        <Link to="/detail">Lihat Detail</Link>
      </div>
      <Space width={20} height={10} />
      <Link to="#" onClick={handleLogout}>
        Logout
      </Link>
    </Container>
  );
};
