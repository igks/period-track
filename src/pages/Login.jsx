import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Button, Card, Form, FormGroup, Input, Label } from "reactstrap";
import { Container } from "../components/Container";
import { Loader } from "../components/Loader";
import { useUser } from "../states/userState";
import { api } from "./../services/api";

export const Login = () => {
  const { user, setUser } = useUser((state) => state);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const onLogin = async () => {
    if (!username || !password) {
      return;
    }
    setLoading(true);
    try {
      await api.login(username, password, rememberMe);
      setUser({ email: username });
    } catch (e) {
      console.log("Login failed", e);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/" />;
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <Container fluid>
      <Card>
        <Form className="p-0">
          <FormGroup className="pb-2 mr-sm-2 mb-sm-0">
            <Label for="exampleEmail" className="mr-sm-2">
              Email
            </Label>
            <Input
              type="email"
              name="email"
              onChange={(ev) => setUsername(ev.currentTarget.value)}
            />
          </FormGroup>
          <FormGroup className="pb-2 mr-sm-2 mb-sm-0">
            <Label for="examplePassword" className="mr-sm-2">
              Password
            </Label>
            <Input
              type="password"
              name="password"
              onChange={(ev) => setPassword(ev.currentTarget.value)}
            />
          </FormGroup>
          <FormGroup className="pb-2 mr-sm-2 mb-sm-0 d-flex justify-content-between">
            <Label htmlFor="rememberMe" className="mr-3">
              Remember me
            </Label>
            <Input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(ev) => setRememberMe(ev.target.checked)}
            />
          </FormGroup>
          <Button color="success" onClick={onLogin}>
            Login
          </Button>
        </Form>
      </Card>
    </Container>
  );
};
