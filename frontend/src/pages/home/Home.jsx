import MessageContainer from "../../components/messages/MessageContainer";
import Sidebar from "../../components/sidebar/Sidebar";

const Home = () => {
  return (
    <div className="flex flex-col sm:flex-row h-[90vh] sm:h-[80vh] md:h-[85vh] w-full max-w-[1100px] glass-panel overflow-hidden">
      <Sidebar />
      <MessageContainer />
    </div>
  );
};
export default Home;
